/** Triangle meshes and instanced leaf batches. Both keep their data in memory, so a lost context can be refilled. */
import { type Resource, gl, gpuReady, register } from '@/engine/gpu';
import { leafProgram } from '@/engine/shaders/leaves';
import { toPix } from '@/shared/projection';

/** Floats per vertex: position 3, normal 3, two vec4 of material data. */
export const STRIDE = 14;
export interface Geometry {
  d: Float32Array;
  n: number;
}
export interface Mesh extends Geometry, Resource {
  vao: WebGLVertexArrayObject;
  vb: WebGLBuffer;
  ib: WebGLBuffer;
  idx: Uint32Array | null;
  cnt: number;
}

function makeMesh(geometry: Geometry, idx: Uint32Array | null, usage: 'STATIC_DRAW' | 'DYNAMIC_DRAW'): Mesh {
  const b: Mesh = {
    ...geometry,
    idx,
    cnt: idx?.length ?? 0,
    vao: null!,
    vb: null!,
    ib: null!,
    create() {
      b.vao = gl.createVertexArray()!;
      b.vb = gl.createBuffer()!;
      b.ib = gl.createBuffer()!;
      gl.bindVertexArray(b.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vb);
      gl.bufferData(gl.ARRAY_BUFFER, b.d, gl[usage]);
      let offset = 0;
      [3, 3, 4, 4].forEach((size, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, offset);
        offset += size * 4;
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
      if (b.idx) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    },
    destroy() {
      gl.deleteVertexArray(b.vao);
      gl.deleteBuffer(b.vb);
      gl.deleteBuffer(b.ib);
    },
  };
  return register(b);
}

/** A mesh that is rebuilt while the scene runs. */
export const mesh = (maxVertices: number) =>
  makeMesh({ d: new Float32Array(maxVertices * STRIDE), n: 0 }, null, 'DYNAMIC_DRAW');

/** A mesh that is built once. The working buffer is trimmed to what was used. */
export function staticMesh(maxVertices: number, build: (g: Geometry, idx: number[]) => void) {
  const g: Geometry = { d: new Float32Array(maxVertices * STRIDE), n: 0 },
    idx: number[] = [];
  build(g, idx);
  const room = g.d.length / STRIDE;
  if (g.n > room) throw new Error(`A mesh needs room for ${g.n} vertices, not ${room}`);
  return makeMesh({ d: g.d.slice(0, g.n * STRIDE), n: g.n }, new Uint32Array(idx), 'STATIC_DRAW');
}

export function setIdx(b: Mesh, indices: number[]) {
  b.idx = new Uint32Array(indices);
  b.cnt = indices.length;
  if (!gpuReady()) return;
  gl.bindVertexArray(b.vao);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.idx, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
}

/** Appends one vertex. */
function vertex(
  b: Geometry,
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number,
  u: number,
  v: number,
  w: number,
  q: number,
  i: number,
  s: number,
  k = 0,
  l = 0,
) {
  const d = b.d;
  let o = b.n++ * STRIDE;
  d[o++] = x;
  d[o++] = y;
  d[o++] = z;
  d[o++] = nx;
  d[o++] = ny;
  d[o++] = nz;
  d[o++] = u;
  d[o++] = v;
  d[o++] = w;
  d[o++] = q;
  d[o++] = i;
  d[o++] = s;
  d[o++] = k;
  d[o] = l;
}

/** `vertex`, also callable with spread vectors: position, normal, four texture values, four material values. */
export const vert = vertex as (b: Geometry, ...values: number[]) => void;

export function upload(b: Mesh) {
  gl.bindBuffer(gl.ARRAY_BUFFER, b.vb);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.d, 0, b.n * STRIDE);
}

export function drawMesh(b: Mesh) {
  gl.bindVertexArray(b.vao);
  gl.drawElements(gl.TRIANGLES, b.cnt, gl.UNSIGNED_INT, 0);
}

/* ----- instanced leaves ----- */

/** Floats per leaf: position + size, axis + width, normal + shade, colour + kind. */
const LEAF_STRIDE = 16;
export type LeafData = number[];
/** Leaves next to each other on screen, so parts out of view can be skipped. */
interface Bin {
  start: number;
  n: number;
  min: number[];
  max: number[];
}
export interface LeafBatch extends Resource {
  vao: WebGLVertexArrayObject;
  inst: WebGLBuffer;
  /** Indices per leaf. */
  cnt: number;
  n: number;
  d: Float32Array;
  bins: Bin[];
}

const LEAVES_PER_BIN = 1500;

/** Splits leaves into upright strips of the reference picture. Their order within a strip is kept. */
function intoBins(leaves: LeafData[]) {
  const count = Math.max(1, Math.round(leaves.length / LEAVES_PER_BIN)),
    keyed = leaves.map((leaf) => ({ leaf, x: toPix(leaf[0], leaf[1], leaf[2])[0] })),
    edges = keyed.map((k) => k.x).sort((a, b) => a - b),
    groups: LeafData[][] = Array.from({ length: count }, () => []);
  for (const { leaf, x } of keyed) {
    let bin = 0;
    while (bin < count - 1 && x >= edges[Math.floor(((bin + 1) * edges.length) / count)]) bin++;
    groups[bin].push(leaf);
  }
  let start = 0;
  const bins = groups.map((group): Bin => {
    const min = [Infinity, Infinity, Infinity],
      max = [-Infinity, -Infinity, -Infinity];
    for (const leaf of group)
      for (let axis = 0; axis < 3; axis++) {
        min[axis] = Math.min(min[axis], leaf[axis] - leaf[3] * 1.5);
        max[axis] = Math.max(max[axis], leaf[axis] + leaf[3] * 1.5);
      }
    const bin = { start, n: group.length, min, max };
    start += group.length;
    return bin;
  });
  return { bins, ordered: groups.flat() };
}

const pointAtLeaf = (first: number) => {
  for (let i = 0; i < 4; i++)
    gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, LEAF_STRIDE * 4, first * LEAF_STRIDE * 4 + i * 16);
};

/** `nu` by `nv` is how finely one leaf bends; `max` is how many leaves fit. */
export function leafBatch(nu: number, nv: number, max: number, leaves: LeafData[] = []): LeafBatch {
  const shape: number[] = [],
    index: number[] = [];
  for (let i = 0; i <= nu; i++) for (let k = 0; k <= nv; k++) shape.push(i / nu, (k / nv) * 2 - 1);
  for (let i = 0; i < nu; i++)
    for (let k = 0; k < nv; k++) {
      const o = i * (nv + 1) + k,
        p = o + nv + 1;
      index.push(o, p, o + 1, o + 1, p, p + 1);
    }
  const { bins, ordered } = intoBins(leaves);
  let buffers: WebGLBuffer[] = [];
  const b: LeafBatch = {
    vao: null!,
    inst: null!,
    cnt: index.length,
    n: leaves.length,
    d: new Float32Array(Math.max(1, max) * LEAF_STRIDE),
    bins,
    create() {
      b.vao = gl.createVertexArray()!;
      buffers = [gl.createBuffer()!, gl.createBuffer()!, gl.createBuffer()!];
      b.inst = buffers[2];
      gl.bindVertexArray(b.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, b.inst);
      gl.bufferData(gl.ARRAY_BUFFER, b.d, gl.DYNAMIC_DRAW);
      for (let i = 1; i <= 4; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribDivisor(i, 1);
      }
      pointAtLeaf(0);
      gl.bindVertexArray(null);
    },
    destroy() {
      gl.deleteVertexArray(b.vao);
      for (const buffer of buffers) gl.deleteBuffer(buffer);
      buffers = [];
    },
  };
  ordered.forEach((leaf, i) => b.d.set(leaf, i * LEAF_STRIDE));
  return register(b);
}

/** Replaces the leaves of a batch that changes every frame. */
export function fillLeaves(b: LeafBatch, leaves: LeafData[]) {
  b.n = b.bins[0].n = Math.min(leaves.length, b.d.length / LEAF_STRIDE);
  for (let i = 0; i < b.n; i++) b.d.set(leaves[i], i * LEAF_STRIDE);
  if (!b.n) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, b.inst);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.d, 0, b.n * LEAF_STRIDE);
}

/** How many leaves of a bin are drawn at this share. */
export const binCount = (bin: Bin, share: number) => (bin.n * share) | 0;

/** How much bigger leaves must be for a share of them to cover as much as all did. */
export const fillGaps = (share: number) => (share < 0.99 ? Math.pow(share, -0.44) : 1);

/** Draws a share of one bin, each leaf `grow` times its size. The leaf program must be in use. */
export function drawBin(b: LeafBatch, bin: Bin, share = 1, grow = 1) {
  const n = binCount(bin, share);
  if (n < 1) return;
  gl.uniform1f(leafProgram.u.uGrow, grow);
  gl.bindVertexArray(b.vao);
  if (b.bins.length > 1) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b.inst);
    pointAtLeaf(bin.start);
  }
  gl.drawElementsInstanced(gl.TRIANGLES, b.cnt, gl.UNSIGNED_SHORT, 0, n);
}

/** Draws a whole batch. The leaf program must be in use. */
export const drawLeaves = (b: LeafBatch) => b.bins.forEach((bin) => drawBin(b, bin));

/* ----- rebuilding index buffers only when the shape changed ----- */
const signatures: Record<string, unknown> = {};
export const changed = (key: string, value: unknown) => signatures[key] !== value && ((signatures[key] = value), true);
export const forget = (key: string) => {
  delete signatures[key];
};
