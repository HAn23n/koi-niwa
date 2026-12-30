/** The player's own garden: bare ground with its ponds, and plants on every dry spot. The ground follows the ponds. */
import { CELL, PLOT } from '@/domain/garden/cells';
import { shoreDist } from '@/domain/pond';
import { ground } from '@/domain/terrain';
import { gpuReady } from '@/engine/gpu';
import {
  type Geometry,
  type LeafBatch,
  type LeafData,
  type Mesh,
  leafBatch,
  staticMesh,
  upload,
  vert,
} from '@/engine/mesh';
import { addLeaf } from '@/scenes/builders';
import { createRng } from '@/scenes/random';
import { linearRgb, mix3, normalize, once, valueNoise } from '@/shared/math';

export interface PlotScene {
  ground: Mesh;
  /** One batch for each square of the plot, so what is out of view can be left out. */
  plants: LeafBatch[];
}

const [X0, Z0, W, H] = PLOT;
/** Between points of the ground: on the plot, and on the land around it. */
const FINE = CELL / 4,
  COARSE = 2;
/** How far the land goes on around the plot: as far as the camera sees from a corner. */
const AROUND = 18;

/** Points along one side. The plot is fine and the land coarse, in one mesh, so no seam can open between them. */
function along(from: number, length: number) {
  const at: number[] = [];
  for (let q = -AROUND; q < 0; q += COARSE) at.push(from + q);
  for (let q = 0; q < length; q += FINE) at.push(from + q);
  for (let q = 0; q <= AROUND; q += COARSE) at.push(from + length + q);
  return at;
}

const xs = along(X0, W),
  zs = along(Z0, H);
/** Around each point the ground is also measured this far to every side, for its slope. */
const e = 0.05,
  MEASURED = [
    [0, 0],
    [-e, 0],
    [e, 0],
    [0, -e],
    [0, e],
  ];
/** The way to the shore where each point was measured, when it was last shaped. */
let shoreWas: Float64Array;

/** Shapes the points of the ground, except those from which the shore is as far as last time. */
function shapeGround(mesh: Geometry) {
  mesh.n = 0;
  for (const x of xs)
    for (const z of zs) {
      let same = true;
      MEASURED.forEach(([dx, dz], k) => {
        const o = mesh.n * MEASURED.length + k,
          d = shoreDist(x + dx, z + dz);
        if (shoreWas[o] !== d) same = false;
        shoreWas[o] = d;
      });
      if (same) {
        mesh.n++;
        continue;
      }
      const nx = ground(x - e, z) - ground(x + e, z),
        nz = ground(x, z - e) - ground(x, z + e),
        l = Math.hypot(nx, 2 * e, nz),
        onPlot = x >= X0 && x <= X0 + W && z >= Z0 && z <= Z0 + H;
      // Below 0.6 the earth is dark, as under trees.
      vert(mesh, x, ground(x, z), z, nx / l, (2 * e) / l, nz / l, 0, onPlot ? 0.85 : 0.4, 0, 0, 0, 0);
    }
}

function buildGround() {
  shoreWas = new Float64Array(xs.length * zs.length * MEASURED.length).fill(NaN);
  return staticMesh(xs.length * zs.length, (mesh, idx) => {
    shapeGround(mesh);
    for (let i = 0; i < xs.length - 1; i++)
      for (let k = 0; k < zs.length - 1; k++) {
        const o = i * zs.length + k,
          p = o + zs.length;
        idx.push(o, p, o + 1, o + 1, p, p + 1);
      }
  });
}

const SQUARE = 2,
  TRIES = 2100;

// shortcut: stand-in leaves that only weigh as much as a full garden, replaced by placed plants in phase 2
function buildPlants() {
  const rng = createRng(2026),
    batches: LeafBatch[] = [];
  for (let x0 = X0; x0 < X0 + W; x0 += SQUARE)
    for (let z0 = Z0; z0 < Z0 + H; z0 += SQUARE) {
      const leaves: LeafData[] = [];
      for (let i = 0; i < TRIES; i++) {
        const x = rng(x0, x0 + SQUARE),
          z = rng(z0, z0 + SQUARE);
        if (shoreDist(x, z) >= -0.25) continue;
        const height = rng(0, 0.5) * valueNoise(x * 1.7, z * 1.7);
        addLeaf(
          leaves,
          [x, ground(x, z) + height, z],
          rng(0.05, 0.09),
          normalize([rng(-1, 1), rng(0, 0.5), rng(-1, 1)]),
          0.6,
          normalize([rng(-0.5, 0.5), 1, rng(-0.5, 0.5)]),
          0.45 + height,
          mix3(linearRgb(38, 74, 26), linearRgb(116, 150, 52), rng()),
          0,
        );
      }
      if (leaves.length) batches.push(leafBatch(4, 2, leaves.length, leaves));
    }
  return batches;
}

export const plotScene = once((): PlotScene => ({ ground: buildGround(), plants: buildPlants() }));

/** Fits the ground to the ponds as they are now, in the buffers it already has. */
export function reshapeGround() {
  const mesh = plotScene().ground;
  shapeGround(mesh);
  if (gpuReady()) upload(mesh);
}
