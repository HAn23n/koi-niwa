/** The ground of the player's own garden, which follows its ponds. What stands on it is in `scenes/items`. */
import { CELL, PLOT } from '@/domain/garden/cells';
import { shoreDist } from '@/domain/pond';
import { ground } from '@/domain/terrain';
import { gpuReady } from '@/engine/gpu';
import { type Geometry, type Mesh, staticMesh, upload, vert } from '@/engine/mesh';
import { once } from '@/shared/math';

export interface PlotScene {
  ground: Mesh;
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

export const plotScene = once((): PlotScene => ({ ground: buildGround() }));

/** Fits the ground to the ponds as they are now, in the buffers it already has. */
export function reshapeGround() {
  const mesh = plotScene().ground;
  shapeGround(mesh);
  if (gpuReady()) upload(mesh);
}
