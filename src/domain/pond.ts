/** Shape of the pond, distances to the shore, and the fixed things standing in it. */
import { settings } from '@/domain/settings';
import { world } from '@/domain/world';
import { clamp, mix, mix3, rand } from '@/shared/math';
import { POOL_X0, POOL_X1, POOL_Z0, POOL_Z1, atH, toPix, toWorld } from '@/shared/projection';

const SHORE = [
  [-230, 1330],
  [-230, 850],
  [40, 778],
  [120, 715],
  [158, 640],
  [150, 560],
  [112, 505],
  [40, 462],
  [-230, 440],
  [-230, 392],
  [80, 384],
  [320, 380],
  [600, 372],
  [850, 368],
  [1000, 380],
  [1150, 412],
  [1300, 458],
  [1450, 512],
  [1600, 580],
  [1730, 640],
  [1880, 690],
  [2030, 730],
  [2110, 830],
  [2030, 900],
  [1990, 960],
  [1935, 1050],
  [1945, 1160],
  [1990, 1330],
].map((p) => toWorld(p[0], p[1]));

const SHORELINE: number[][] = [];

SHORE.forEach((b, i) => {
  const n = SHORE.length,
    a = SHORE[(i + n - 1) % n],
    c = SHORE[(i + 1) % n],
    d = SHORE[(i + 2) % n];
  for (let k = 0; k < 5; k++) {
    const t = k / 5,
      f = (j: number) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    SHORELINE.push([f(0), f(1)]);
  }
});

const NAV_X0 = -6.5;

const NAV_Z0 = -9.5;

const NAV_W = 13;

const NAV_H = 8.7;

const NAV_NX = 208;

const NAV_NZ = 140;

const navGrid = new Float32Array(NAV_NX * NAV_NZ);

for (let j = 0; j < NAV_NZ; j++)
  for (let i = 0; i < NAV_NX; i++) {
    const x = NAV_X0 + ((i + 0.5) / NAV_NX) * NAV_W,
      z = NAV_Z0 + ((j + 0.5) / NAV_NZ) * NAV_H;
    let d = 1e9,
      c = false;
    for (let k = 0, l = SHORELINE.length - 1; k < SHORELINE.length; l = k++) {
      const [ax, az] = SHORELINE[l],
        [bx, bz] = SHORELINE[k],
        ex = bx - ax,
        ez = bz - az,
        t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1);
      d = Math.min(d, (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2);
      if (az > z !== bz > z && x < (ex * (z - az)) / ez + ax) c = !c;
    }
    navGrid[j * NAV_NX + i] = Math.sqrt(d) * (c ? 1 : -1);
  }

/** A body of water a fish can live in. `spots` are the points with room to turn round. */
export interface Basin {
  id: number;
  area: number;
  spots: number[][];
}
/** The way to the shore, sampled over a rectangle of the garden. */
export interface Shore {
  x0: number;
  z0: number;
  w: number;
  h: number;
  nx: number;
  nz: number;
  /** Metres to the shore, positive in water. */
  d: Float32Array;
  /** The same for a fish, which does not enter streams. */
  swim: Float32Array;
  /** Which basin a sample belongs to; 0 = none. */
  basin: Uint8Array | null;
  basins: Basin[];
}

const CLASSIC: Shore = {
  x0: NAV_X0,
  z0: NAV_Z0,
  w: NAV_W,
  h: NAV_H,
  nx: NAV_NX,
  nz: NAV_NZ,
  d: navGrid,
  swim: navGrid,
  basin: null,
  basins: [],
};
let shore = CLASSIC;

type Circle = readonly [x: number, z: number, r: number];
/** Rocks and posts standing in the ponds of the plot. The classic garden's are written out where they matter. */
let obstacles: readonly Circle[] = [];
/** Where a fish can go in each basin, worked out when first asked for: too much to do for every fish and frame. */
const rooms = new Map<number, { spots: number[][]; crowded: boolean }>();
type Stage = { x: number; z: number; r: number };
/** What `openWater` and the floating lanterns of the plot have worked out for the ponds and rocks as they are. */
let open: Stage | null = null,
  moored: number[][] | null = null;
export const setObstacles = (list: readonly Circle[]) => {
  obstacles = list;
  rooms.clear();
  open = moored = null;
};
/** Metres to the nearest rock or post, negative inside it. */
export const besideRocks = (x: number, z: number) => {
  let d = Infinity;
  // Asked many times for every fish and frame, and Math.hypot is many times slower.
  for (const [ox, oz, r] of obstacles) d = Math.min(d, Math.sqrt((x - ox) ** 2 + (z - oz) ** 2) - r);
  return d;
};
/** Brings something that ran into a rock back to its edge. */
export function leaveRocks(o: { x: number; z: number }) {
  for (const [x, z, r] of obstacles) {
    const d = Math.hypot(o.x - x, o.z - z);
    if (d > r) continue;
    const k = (r + 0.001) / (d || 1);
    o.x = x + (o.x - x) * k;
    o.z = z + (o.z - z) * k;
  }
}

let middle: Stage | null = null;
/** The point of the largest basin furthest from its shore, and how far that is. Only for the plot. */
export const stage = () => {
  if (!middle) {
    const { spots } = shore.basins.reduce((a, b) => (b.area > a.area ? b : a));
    middle = { x: 0, z: 0, r: 0 };
    for (const [x, z] of spots) {
      const r = shoreDist(x, z);
      if (r > middle.r) middle = { x, z, r };
    }
  }
  return middle;
};

/** Less water around than this, and nothing is put there. */
export const NO_ROOM = 0.12;

/**
 * Like `stage`, but counting rocks: where boats, wishes and the breathing ring go on the plot, and the room around it.
 * The largest pond, unless rocks have filled it.
 */
export function openWater() {
  if (!open) {
    const best = (list: Basin[]) => {
      let found = { x: 0, z: 0, r: -Infinity };
      for (const { spots } of list)
        for (const [x, z] of spots) {
          const r = clearance(x, z);
          if (r > found.r) found = { x, z, r };
        }
      return found;
    };
    open = best([shore.basins.reduce((a, b) => (b.area > a.area ? b : a))]);
    if (open.r < NO_ROOM) open = best(shore.basins);
  }
  return open;
}

/** Whether a move would take something floating on the plot closer than `room` to the bank or a rock. */
export function runsAground(from: { x: number; z: number }, x: number, z: number, room: number) {
  if (shore === CLASSIC) return false;
  const free = clearance(x, z);
  return free < room && free < clearance(from.x, from.z);
}

/** Swaps the pond for others, without anything standing in them; `null` brings the classic one back. */
export const setShore = (s: Shore | null) => {
  shore = s ?? CLASSIC;
  setObstacles([]);
  middle = null;
};
export const basins = () => shore.basins;

/** The basin at a point, or 0, also inside a rock. The classic garden has one pond and does not number it. */
export function basinAt(x: number, z: number) {
  const { x0, z0, w, h, nx, nz, basin } = shore,
    i = Math.floor(((x - x0) / w) * nx),
    j = Math.floor(((z - z0) / h) * nz);
  return !basin || i < 0 || j < 0 || i >= nx || j >= nz || besideRocks(x, z) < 0 ? 0 : basin[j * nx + i];
}

function sample(d: Float32Array, x: number, z: number) {
  const { x0, z0, w, h, nx, nz } = shore,
    u = clamp(((x - x0) / w) * nx - 0.5, 0, nx - 1.01),
    v = clamp(((z - z0) / h) * nz - 0.5, 0, nz - 1.01),
    i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    o = j * nx + i;
  return mix(mix(d[o], d[o + 1], a), mix(d[o + nx], d[o + nx + 1], a), b);
}
export const shoreDist = (x: number, z: number) => sample(shore.d, x, z);

const inOpenWater = (x: number, z: number) => {
  const p = toPix(x, 0, z);
  return p[0] > 90 && p[0] < 1880 && p[1] > 420 && p[1] < 1090 && !(p[0] > 1180 && p[1] > 655 && p[1] < 930);
};

/** How much room there is on the water: to the shore, the turtle's rock and the posts of the gate. */
export function clearance(x: number, z: number) {
  if (shore !== CLASSIC) return Math.min(shoreDist(x, z), besideRocks(x, z));
  let d = Math.min(shoreDist(x, z), Math.hypot(x - ROCK[0], z - ROCK[1]) - 0.24);
  if (settings.torii) for (const q of TORII_POSTS) d = Math.min(d, Math.hypot(x - q[0], z - q[2]) - 0.035);
  return d;
}

/** The point of a basin with the most water around it, for one that rocks have filled. */
function widestGap(id: number) {
  const { x0, z0, w, h, nx, nz, swim, basin } = shore;
  let best = [0, 0],
    most = -Infinity;
  for (let o = 0; o < swim.length; o++) {
    if (basin![o] !== id) continue;
    const x = x0 + (((o % nx) + 0.5) / nx) * w,
      z = z0 + ((((o / nx) | 0) + 0.5) / nz) * h,
      room = Math.min(swim[o], besideRocks(x, z));
    if (room > most) {
      most = room;
      best = [x, z];
    }
  }
  return best;
}

/** The spots of a basin where a fish can turn round beside the rocks, or its widest gap when it is too crowded. */
function roomIn({ id, spots }: Basin) {
  let room = rooms.get(id);
  if (!room) {
    const clear = spots.filter(([x, z]) => besideRocks(x, z) > 0.2);
    room = clear.length ? { spots: clear, crowded: false } : { spots: [widestGap(id)], crowded: true };
    rooms.set(id, room);
  }
  return room;
}

/** The basins that rocks have not filled, or all of them when none is left. */
export const roomyBasins = () => {
  const roomy = shore.basins.filter((b) => !roomIn(b).crowded);
  return roomy.length ? roomy : shore.basins;
};

/** Somewhere with room for a fish: in one basin, or anywhere, larger ponds more often. */
export function randomSpot(basin = 0): number[] {
  if (shore !== CLASSIC) {
    const { basins } = shore;
    let at = Math.random() * basins.reduce((n, b) => n + b.area, 0);
    const { spots } = roomIn(basins.find((b) => (basin ? b.id === basin : (at -= b.area) < 0)) ?? basins[0]);
    return spots[(Math.random() * spots.length) | 0];
  }
  for (let k = 0; k < 200; k++) {
    const x = rand(POOL_X0, POOL_X1),
      z = rand(POOL_Z0, POOL_Z1);
    if (shoreDist(x, z) > 0.28 && Math.hypot(x - ROCK[0], z - ROCK[1]) > 0.45 && inOpenWater(x, z)) return [x, z];
  }
  return [-0.3, -2.8];
}

export const PADS = [
  [1395, 592, 0.17, 1],
  [1500, 628, 0.13, 0],
  [1330, 625, 0.115, 0],
  [1800, 1035, 0.17, 0],
  [1735, 985, 0.12, 0],
  [1690, 1075, 0.135, 2],
  [560, 470, 0.13, 0],
  [660, 440, 0.15, 1],
  [455, 500, 0.11, 0],
];

export const DECK_Y = 0.17;

const DECK = [atH(1203, 688, DECK_Y), atH(1952, 668, DECK_Y), atH(2105, 818, DECK_Y), atH(1232, 836, DECK_Y)];

/** Point on the bridge: `u` along it, `v` across it. */
export const deckPoint = (u: number, v: number) => mix3(mix3(DECK[0], DECK[1], u), mix3(DECK[3], DECK[2], u), v);

export const onDeck = (x: number, z: number) => {
  if (shore !== CLASSIC) return false;
  const n = [0, 1, 2, 3];
  return n.every((i) => {
    const a = DECK[i],
      b = DECK[(i + 1) % 4];
    return (b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0]) >= 0;
  });
};

export const TORO = toWorld(742, 398);

export const SHISHI = toWorld(1012, 408);

/** The red gate in the shallows, clear of the bamboo: its middle at the top of the beam. It stands along the shore. */
const GATE = toWorld(1164, 448);
export const TORII = [GATE[0], 0.46, GATE[1]];
export const TORII_TURN = 0.1;
/** A point of the gate, `d` metres along the beam from its middle. */
export const toriiPoint = (d: number, y: number) => [
  TORII[0] + d * Math.cos(TORII_TURN),
  y,
  TORII[2] + d * Math.sin(TORII_TURN),
];
const TORII_POSTS = [-0.16, 0.16].map((d) => toriiPoint(d, 0));
/** On the bank where the gate would be, or between the lantern and the bamboo when the gate is there. The third number is
 * how high it stands on the snow. */
export const SNOWMAN_SPOTS = [
  [...toWorld(1136, 402), 0.09],
  [...toWorld(856, 394), 0.2],
];

/* The rock where the turtle basks */
export const ROCK = toWorld(1118, 935);

/** Room for a fish: to the shore, to the turtle's rock, or to what stands in the ponds of the plot. */
export const swimDist = (x: number, z: number) => {
  const d = sample(shore.swim, x, z);
  if (shore !== CLASSIC) return Math.min(d, besideRocks(x, z));
  return settings.turtle ? Math.min(d, Math.hypot(x - ROCK[0], z - ROCK[1]) - 0.2) : d;
};

/* Every place a lamp can stand. The first ones are used first. */
const FLOAT_SPOTS = [
  [545, 800],
  [1000, 580],
  [880, 945],
  [700, 660],
  [420, 640],
  [835, 505],
  [640, 960],
  [720, 500],
].map((p) => toWorld(p[0], p[1]));

const DECK_SPOTS = [
  [0.052, 0.13],
  [0.66, 0.12],
  [0.95, 0.14],
  [0.36, 0.1],
].map((q) => deckPoint(q[0], q[1]));

/** On the plot: a spiral out from the open water. Spread wide first, then closer where a pond is small. */
function moorings() {
  if (!moored) {
    const { x, z } = openWater();
    moored = [];
    for (const apart of [0.5, 0.24])
      for (let k = 0; k < 800 && moored.length < 8; k++) {
        const d = 0.16 * Math.sqrt(k),
          px = x + Math.cos(k * 2.39996) * d,
          pz = z + Math.sin(k * 2.39996) * d;
        // A lantern drifts in a small round about its place, so it needs room for that too.
        if (clearance(px, pz) > 0.2 && moored.every(([qx, qz]) => Math.hypot(px - qx, pz - qz) >= apart))
          moored.push([px, pz]);
      }
  }
  return moored;
}

export const floatLamps = () =>
  settings.floatLamps ? (shore === CLASSIC ? FLOAT_SPOTS : moorings()).slice(0, settings.floatN) : [];
export const deckLamps = () => (settings.lamps ? DECK_SPOTS.slice(0, settings.lampN) : []);

/** Where the pair of kingfishers sits, on the branch in the far right corner. */
export const PAIR_PERCH = [2.14, 0.62, -3.9];

const pads = new Float32Array(PADS.length * 4);
/** Where every lily pad has drifted to, and the cosine and sine of its turn. */
export function padUniforms() {
  for (let i = 0; i < PADS.length; i++) {
    const [x, , z] = padAt(i),
      turn = i * 2.4 + Math.sin((world.time * 0.35 + i * 2.1) * 0.6) * 0.07;
    pads.set([x, z, Math.cos(turn), Math.sin(turn)], i * 4);
  }
  return pads;
}

export const padAt = (i: number) => {
  const [px, py, rr] = PADS[i],
    w = toWorld(px, py),
    t = world.time * 0.35 + i * 2.1;
  return [w[0] + Math.sin(t) * 0.012, 0.012, w[1] + Math.cos(t * 0.8) * 0.009, rr];
};
