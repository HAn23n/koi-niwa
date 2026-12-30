/** Turns cells of water into ponds with round banks: the distance to the shore everywhere, and which pond is which. */
import { CELL, COLS, PLOT, ROWS } from '@/domain/garden/cells';
import type { Basin, Shore } from '@/domain/pond';

/** Samples per cell, along each side. */
const FINE = 4,
  STEP = CELL / FINE,
  NX = COLS * FINE,
  NZ = ROWS * FINE;
/** Blurring the cells rounds their corners. In samples. */
const SIGMA = 2,
  RADIUS = 5;
/** A fish turns round in water this far from the shore, and needs a pond with a point this deep in. In metres. */
const ROOM = 0.28,
  HOME = 0.45;

const sampleX = (i: number) => PLOT[0] + (i + 0.5) * STEP;
const sampleZ = (j: number) => PLOT[1] + (j + 0.5) * STEP;

/** How wet each sample is, 0..1. The bank runs where it is a half. */
function soften(cells: Uint8Array) {
  const wet = new Float32Array(NX * NZ);
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const c = (i / FINE) | 0,
        r = (j / FINE) | 0,
        // The outermost cells stay land, so water never runs off the plot.
        inside = c > 0 && r > 0 && c < COLS - 1 && r < ROWS - 1;
      wet[j * NX + i] = inside ? cells[r * COLS + c] : 0;
    }
  const kernel = Array.from({ length: RADIUS * 2 + 1 }, (_, i) => Math.exp(-((i - RADIUS) ** 2) / (2 * SIGMA ** 2))),
    sum = kernel.reduce((a, b) => a + b, 0);
  const blur = (from: Float32Array, dx: number, dz: number) => {
    const to = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        let s = 0;
        for (let k = -RADIUS; k <= RADIUS; k++) {
          const x = i + k * dx,
            z = j + k * dz;
          // Past the edge of the plot it is dry.
          if (x >= 0 && z >= 0 && x < NX && z < NZ) s += kernel[k + RADIUS] * from[z * NX + x];
        }
        to[j * NX + i] = s / sum;
      }
    return to;
  };
  return blur(blur(wet, 1, 0), 0, 1);
}

/** Metres to the bank, positive in water. Every sample learns its nearest point of the bank from its neighbours. */
function distances(wet: Float32Array) {
  const near = new Float32Array(NX * NZ * 2).fill(1e6);
  const offer = (i: number, j: number, x: number, z: number) => {
    const o = (j * NX + i) * 2;
    if ((x - sampleX(i)) ** 2 + (z - sampleZ(j)) ** 2 < (near[o] - sampleX(i)) ** 2 + (near[o + 1] - sampleZ(j)) ** 2) {
      near[o] = x;
      near[o + 1] = z;
    }
  };
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++)
      for (const [di, dj] of [
        [1, 0],
        [0, 1],
      ]) {
        if (i + di >= NX || j + dj >= NZ) continue;
        const a = wet[j * NX + i] - 0.5,
          b = wet[(j + dj) * NX + i + di] - 0.5;
        if (a > 0 === b > 0) continue;
        const t = a / (a - b),
          x = sampleX(i + di * t),
          z = sampleZ(j + dj * t);
        offer(i, j, x, z);
        offer(i + di, j + dj, x, z);
      }
  const learn = (i: number, j: number, di: number, dj: number) => {
    const x = i + di,
      z = j + dj;
    if (x < 0 || z < 0 || x >= NX || z >= NZ) return;
    const p = (z * NX + x) * 2;
    offer(i, j, near[p], near[p + 1]);
  };
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++)
      for (const [di, dj] of [
        [-1, 0],
        [-1, -1],
        [0, -1],
        [1, -1],
      ])
        learn(i, j, di, dj);
    for (let i = NX - 1; i >= 0; i--) learn(i, j, 1, 0);
  }
  for (let j = NZ - 1; j >= 0; j--) {
    for (let i = NX - 1; i >= 0; i--)
      for (const [di, dj] of [
        [1, 0],
        [1, 1],
        [0, 1],
        [-1, 1],
      ])
        learn(i, j, di, dj);
    for (let i = 0; i < NX; i++) learn(i, j, -1, 0);
  }
  return wet.map(
    (w, o) => Math.hypot(near[o * 2] - sampleX(o % NX), near[o * 2 + 1] - sampleZ((o / NX) | 0)) * (w > 0.5 ? 1 : -1),
  );
}

/** Numbers the ponds a fish can live in. Two ponds joined by a narrow stream stay two. */
function basinsOf(d: Float32Array) {
  const basin = new Uint8Array(NX * NZ),
    basins: Basin[] = [],
    seen = new Uint8Array(NX * NZ);
  // Neighbours never leave the grid: the outermost samples are always land.
  const around = (o: number) => [o - 1, o + 1, o - NX, o + NX];
  let edge: number[] = [];
  for (let start = 0; start < d.length; start++) {
    if (seen[start] || d[start] <= ROOM) continue;
    const pool = [start];
    seen[start] = 1;
    for (let k = 0; k < pool.length; k++)
      for (const n of around(pool[k]))
        if (!seen[n] && d[n] > ROOM) {
          seen[n] = 1;
          pool.push(n);
        }
    if (!pool.some((o) => d[o] >= HOME)) continue;
    const id = basins.length + 1;
    for (const o of pool) basin[o] = id;
    basins.push({ id, area: 0, spots: pool.map((o) => [sampleX(o % NX), sampleZ((o / NX) | 0)]) });
    edge.push(...pool);
  }
  // The shallows, and each half of a stream, belong to the nearest pond.
  while (edge.length) {
    const next: number[] = [];
    for (const o of edge)
      for (const n of around(o))
        if (!basin[n] && d[n] > 0) {
          basin[n] = basin[o];
          next.push(n);
        }
    edge = next;
  }
  for (const id of basin) if (id) basins[id - 1].area += STEP * STEP;
  return { basin, basins };
}

export function buildShore(cells: Uint8Array): Shore {
  const d = distances(soften(cells));
  return { x0: PLOT[0], z0: PLOT[1], w: PLOT[2], h: PLOT[3], nx: NX, nz: NZ, d, ...basinsOf(d) };
}
