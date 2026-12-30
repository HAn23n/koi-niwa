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
  HOME = 0.45,
  /** How far into a stream still belongs to the pond. */
  MOUTH = 0.1;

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

/** For every sample the nearest of some points, each learnt from the neighbours. Points are offered first, then spread. */
function nearest() {
  const near = new Float32Array(NX * NZ * 2).fill(1e6);
  const offer = (i: number, j: number, x: number, z: number) => {
    const o = (j * NX + i) * 2;
    if ((x - sampleX(i)) ** 2 + (z - sampleZ(j)) ** 2 < (near[o] - sampleX(i)) ** 2 + (near[o + 1] - sampleZ(j)) ** 2) {
      near[o] = x;
      near[o + 1] = z;
    }
  };
  const learn = (i: number, j: number, di: number, dj: number) => {
    const x = i + di,
      z = j + dj;
    if (x < 0 || z < 0 || x >= NX || z >= NZ) return;
    const p = (z * NX + x) * 2;
    offer(i, j, near[p], near[p + 1]);
  };
  const spread = () => {
    // Down the plot and back up, each row both ways: enough for the news to reach every corner.
    for (const s of [1, -1])
      for (let r = 0; r < NZ; r++) {
        const j = s > 0 ? r : NZ - 1 - r;
        for (let c = 0; c < NX; c++) {
          const i = s > 0 ? c : NX - 1 - c;
          learn(i, j, -s, 0);
          learn(i, j, -s, -s);
          learn(i, j, 0, -s);
          learn(i, j, s, -s);
        }
        for (let c = 0; c < NX; c++) learn(s > 0 ? NX - 1 - c : c, j, s, 0);
      }
    return near;
  };
  return { offer, spread };
}

/** Metres to the bank, positive in water. */
function distances(wet: Float32Array) {
  const { offer, spread } = nearest();
  const cross = (i: number, j: number, di: number, dj: number) => {
    if (i + di >= NX || j + dj >= NZ) return;
    const a = wet[j * NX + i] - 0.5,
      b = wet[(j + dj) * NX + i + di] - 0.5;
    if (a > 0 === b > 0) return;
    const t = a / (a - b),
      x = sampleX(i + di * t),
      z = sampleZ(j + dj * t);
    offer(i, j, x, z);
    offer(i + di, j + dj, x, z);
  };
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      cross(i, j, 1, 0);
      cross(i, j, 0, 1);
    }
  const near = spread();
  return wet.map(
    (w, o) => Math.hypot(near[o * 2] - sampleX(o % NX), near[o * 2 + 1] - sampleZ((o / NX) | 0)) * (w > 0.5 ? 1 : -1),
  );
}

/** The ponds a fish can live in. Two ponds joined by a narrow stream stay two. */
function findBasins(d: Float32Array) {
  const basins: Basin[] = [],
    seen = new Uint8Array(NX * NZ);
  for (let start = 0; start < d.length; start++) {
    if (seen[start] || d[start] <= ROOM) continue;
    const pool = [start];
    seen[start] = 1;
    // Neighbours never leave the grid: its outermost samples are always land.
    for (let k = 0; k < pool.length; k++)
      for (const n of [pool[k] - 1, pool[k] + 1, pool[k] - NX, pool[k] + NX])
        if (!seen[n] && d[n] > ROOM) {
          seen[n] = 1;
          pool.push(n);
        }
    if (pool.some((o) => d[o] >= HOME))
      basins.push({ id: basins.length + 1, area: 0, spots: pool.map((o) => [sampleX(o % NX), sampleZ((o / NX) | 0)]) });
  }
  return basins;
}

export function buildShore(cells: Uint8Array): Shore {
  const d = distances(soften(cells)),
    basins = findBasins(d),
    basin = new Uint8Array(NX * NZ),
    { offer, spread } = nearest(),
    sampleAt = (x: number, z: number) => Math.floor((z - PLOT[1]) / STEP) * NX + Math.floor((x - PLOT[0]) / STEP);
  for (const { id, spots } of basins)
    for (const [x, z] of spots) {
      const o = sampleAt(x, z);
      basin[o] = id;
      offer(o % NX, (o / NX) | 0, x, z);
    }
  const near = spread();
  // The bank as a fish knows it: water it could not turn round in, such as a stream, counts as land.
  const swim = d.map((wet, o) => {
    const x = near[o * 2],
      z = near[o * 2 + 1];
    if (!basins.length) return -1;
    const spot = sampleAt(x, z),
      room = d[spot] - Math.hypot(x - sampleX(o % NX), z - sampleZ((o / NX) | 0));
    // Shallows and the mouth of a stream belong to the pond they open into.
    if (wet > 0 && room > -MOUTH) basin[o] = basin[spot];
    return room;
  });
  for (const id of basin) if (id) basins[id - 1].area += STEP * STEP;
  return { x0: PLOT[0], z0: PLOT[1], w: PLOT[2], h: PLOT[3], nx: NX, nz: NZ, d, swim, basin, basins };
}

/** Whether these cells hold a pond a fish can live in. Leaves the live pond alone. */
export const hasPond = (cells: Uint8Array) => findBasins(distances(soften(cells))).length > 0;
