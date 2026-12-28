/** Triangle meshes and instanced leaf batches. Both keep their data in memory, so a lost context can be refilled. */
import { type Resource, gl, gpuReady, register } from '@/engine/gpu';
import { leafProgram } from '@/engine/shaders/leaves';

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
export interface LeafBatch extends Resource {
  vao: WebGLVertexArrayObject;
  inst: WebGLBuffer;
  cnt: number;
  n: number;
  d: Float32Array;
}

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
  let buffers: WebGLBuffer[] = [];
  const b: LeafBatch = {
    vao: null!,
    inst: null!,
    cnt: index.length,
    n: 0,
    d: new Float32Array(Math.max(1, max) * LEAF_STRIDE),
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
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(i + 1);
        gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, LEAF_STRIDE * 4, i * 16);
        gl.vertexAttribDivisor(i + 1, 1);
      }
      gl.bindVertexArray(null);
    },
    destroy() {
      gl.deleteVertexArray(b.vao);
      for (const buffer of buffers) gl.deleteBuffer(buffer);
      buffers = [];
    },
  };
  leaves.forEach((leaf, i) => b.d.set(leaf, i * LEAF_STRIDE));
  b.n = leaves.length;
  return register(b);
}

/** Replaces the leaves of a batch that changes every frame. */
export function fillLeaves(b: LeafBatch, leaves: LeafData[]) {
  b.n = Math.min(leaves.length, b.d.length / LEAF_STRIDE);
  for (let i = 0; i < b.n; i++) b.d.set(leaves[i], i * LEAF_STRIDE);
  if (!b.n) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, b.inst);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.d, 0, b.n * LEAF_STRIDE);
}

export function drawLeaves(b: LeafBatch, n = b.n) {
  if (n < 1) return;
  gl.bindVertexArray(b.vao);
  gl.drawElementsInstanced(gl.TRIANGLES, b.cnt, gl.UNSIGNED_SHORT, 0, n);
}

/** Draws only a share of the leaves and grows them to fill the gaps. Needs the leaf program to be in use. */
export function drawLeavesThinned(b: LeafBatch, share: number, n = b.n) {
  gl.uniform1f(leafProgram.u.uGrow, share < 0.99 ? Math.pow(share, -0.44) : 1);
  drawLeaves(b, (n * share) | 0);
  gl.uniform1f(leafProgram.u.uGrow, 1);
}

/* ----- rebuilding index buffers only when the shape changed ----- */
const signatures: Record<string, unknown> = {};
export const changed = (key: string, value: unknown) => signatures[key] !== value && ((signatures[key] = value), true);
export const forget = (key: string) => {
  delete signatures[key];
};
