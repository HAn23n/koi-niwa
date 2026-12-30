/** How the koi swim, feed, avoid each other and raise their fry. */
import { found } from '@/domain/book';
import { GROWN, grown, petLength, pets } from '@/domain/pets';
import { basinAt, besideRocks, leaveRocks, randomSpot, roomyBasins, swimDist } from '@/domain/pond';
import { graphics } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { TAU, clamp, mix, rand, wrapAngle } from '@/shared/math';
import { toWorld } from '@/shared/projection';

export interface Fish {
  id: number | null;
  /** The basin it lives in; 0 in the classic garden. */
  home: number;
  L0: number;
  x: number;
  z: number;
  a: number;
  L: number;
  kind: number;
  seed: number;
  y: number;
  ty: number;
  ph: number;
  sp: number;
  cr: number;
  goal: number[];
  gt: number;
  bend: number;
  pec: number;
  glide: number;
  nib: number;
  sx: Float32Array;
  sz: Float32Array;
  mom?: number;
  slot: number;
}
export interface Pellet {
  x: number;
  z: number;
  h: number;
  v: number;
  t: number;
}
export const fish: Fish[] = [];
export const pond: { fry: Fish[]; pellets: Pellet[]; hover: number[] | null; hoverTime: number } = {
  fry: [],
  pellets: [],
  hover: null,
  hoverTime: 0,
};

export const SPINE = 22;

const START = [
  [620, 860],
  [1080, 1010],
  [900, 640],
  [330, 1000],
  [1250, 570],
];

/** The basin with the most room for one more. */
const roomiest = (living = (id: number) => fish.filter((f) => f.home === id).length) => {
  let best = 0,
    least = Infinity;
  for (const { id, area } of roomyBasins()) {
    const crowd = living(id) / area;
    if (crowd < least) {
      least = crowd;
      best = id;
    }
  }
  return best;
};

function makeFish(i: number, home = roomiest()): Fish {
  const kind = [0, 1, 2, 3, 4, 0, 5, 4, 1, 0, 2, 3, 0, 4, 1, 5, 0, 2][i % 18],
    hero = i < 5;
  const [x, z] = hero && !home ? toWorld(START[i][0], START[i][1]) : randomSpot(home);
  const a = rand(0, TAU),
    L0 = hero ? petLength(i) : rand(0.36, 0.56),
    L = L0 * settings.fishSz;
  return {
    id: hero ? i : null,
    home,
    L0,
    x,
    z,
    a,
    L,
    kind: hero ? pets[i].kind : kind,
    seed: hero ? pets[i].seed : Math.random(),
    y: -0.12,
    ty: rand(-0.24, -0.09),
    ph: rand(0, 6),
    sp: 0.1,
    cr: rand(0.11, 0.18),
    goal: randomSpot(home),
    gt: rand(6, 14),
    bend: 0,
    pec: rand(0, 6),
    glide: rand(0, 9),
    nib: 0,
    slot: 0,
    sx: Float32Array.from({ length: SPINE }, (_, j) => x - (Math.cos(a) * L * j) / (SPINE - 1)),
    sz: Float32Array.from({ length: SPINE }, (_, j) => z - (Math.sin(a) * L * j) / (SPINE - 1)),
  };
}

export function stepFish(f: Fish, dt: number) {
  let tx = f.goal[0],
    tz = f.goal[1],
    sp = f.cr * settings.fishSp * (1 + 0.35 * Math.sin(world.time * 0.35 + f.glide)),
    rate = 0.75,
    ty = f.ty,
    feed: Pellet | null = null;
  f.L += ((f.id != null ? petLength(f.id) : f.L0) * settings.fishSz - f.L) * Math.min(1, dt * 0.8);
  f.gt -= dt;
  const hx = f.x + Math.cos(f.a) * f.L * 0.02,
    hz = f.z + Math.sin(f.a) * f.L * 0.02;
  let bd = 9;
  for (const p of pond.pellets) {
    const d = Math.hypot(p.x - hx, p.z - hz);
    if (d < bd && basinAt(p.x, p.z) === f.home) {
      bd = d;
      feed = p;
    }
  }
  if (feed) {
    tx = feed.x;
    tz = feed.z;
    {
      const bn = f.id != null ? grown(pets[f.id].meals) : 0.3;
      rate = 2.4 + bn * 0.6;
      sp = clamp(bd * 1.1, 0.1, 0.52 + 0.2 * bn);
    }
    ty = bd < 0.7 ? -0.028 : -0.09;
    if (bd < 0.05) {
      pond.pellets.splice(pond.pellets.indexOf(feed), 1);
      ripple(feed.x, feed.z, 0.035, 0.01);
      f.nib = 0.35;
      f.goal = randomSpot(f.home);
      f.gt = 9;
      ate(f);
    }
  } else if (
    f.id != null &&
    pond.hover &&
    pond.hoverTime > 0.7 &&
    pets[f.id].meals >= 30 &&
    Math.hypot(pond.hover[0] - f.x, pond.hover[1] - f.z) < 2.4 &&
    basinAt(pond.hover[0], pond.hover[1]) === f.home
  ) {
    const q = f.id * 1.257 + world.time * 0.12;
    tx = pond.hover[0] + Math.cos(q) * 0.24;
    tz = pond.hover[1] + Math.sin(q) * 0.2;
    ty = -0.05;
    rate = 1.2;
    sp = clamp(Math.hypot(tx - f.x, tz - f.z) * 0.7, 0.07, 0.32);
  } else if (Math.hypot(tx - f.x, tz - f.z) < 0.25 || f.gt < 0) {
    f.goal = randomSpot(f.home);
    f.gt = rand(8, 18);
    f.ty = rand(-0.26, -0.07);
  }
  if (f.mom != null) {
    const m = fish.find((o) => o.id === f.mom);
    if (m) {
      const bk = m.L * 0.55 + 0.1 + 0.1 * f.slot,
        sd = (f.slot - 1) * 0.13 + Math.sin(world.time * 0.9 + f.slot * 2) * 0.05;
      tx = m.x - Math.cos(m.a) * bk - Math.sin(m.a) * sd;
      tz = m.z - Math.sin(m.a) * bk + Math.cos(m.a) * sd;
      const q = Math.hypot(tx - f.x, tz - f.z);
      sp = clamp(q * 1.5, 0.05, 0.6);
      rate = 3;
      ty = m.y + 0.03;
    }
  }
  let dx = tx - f.x,
    dz = tz - f.z;
  const l = Math.hypot(dx, dz) || 1;
  dx /= l;
  dz /= l;
  const ax = f.x + Math.cos(f.a) * 0.32,
    az = f.z + Math.sin(f.a) * 0.32,
    dd = Math.min(swimDist(ax, az), swimDist(f.x, f.z) + 0.05);
  if (dd < 0.3) {
    const e = 0.08,
      gx = swimDist(ax + e, az) - swimDist(ax - e, az) + swimDist(f.x + e, f.z) - swimDist(f.x - e, f.z),
      gz = swimDist(ax, az + e) - swimDist(ax, az - e) + swimDist(f.x, f.z + e) - swimDist(f.x, f.z - e),
      g = Math.hypot(gx, gz) || 1,
      k = ((0.3 - dd) / 0.3) * (feed ? 1.2 : 2.6);
    dx += (gx / g) * k;
    dz += (gz / g) * k;
    rate = Math.max(rate, 1.7);
  }
  for (const o of f.mom != null ? [] : fish)
    if (o !== f) {
      for (const j of [0, 9]) {
        const ox = f.x - o.sx[j],
          oz = f.z - o.sz[j],
          d = Math.hypot(ox, oz);
        if (d < 0.3) {
          const k = ((0.3 - d) / 0.3) * (feed ? 0.8 : 1.5);
          dx += (ox / (d || 1)) * k;
          dz += (oz / (d || 1)) * k;
          if (Math.abs(o.y - f.y) < 0.09) ty += f.kind + f.seed > o.kind + o.seed ? -0.07 : 0.03;
        }
      }
    }
  const df = clamp(wrapAngle(Math.atan2(dz, dx) - f.a), -1.6, 1.6),
    want = clamp(df * 1.6, -rate, rate);
  f.bend += (want - f.bend) * Math.min(1, dt * 3.2);
  f.a += f.bend * dt;
  f.sp += (sp - f.sp) * Math.min(1, dt * (sp > f.sp ? 2.2 : 0.9));
  f.y += (clamp(ty, -0.32, -0.025) - f.y) * Math.min(1, dt * 1.4);
  f.ph += dt * (2.2 + f.sp * 17) * (f.mom != null ? 1.8 : 1);
  f.pec += dt * (1.5 + (1 - clamp(f.sp * 3, 0, 1)) * 2.2);
  f.nib = Math.max(0, f.nib - dt);
  f.x += Math.cos(f.a) * f.sp * dt;
  f.z += Math.sin(f.a) * f.sp * dt;
  stayInWater(f, dt);
  const seg = f.L / (SPINE - 1);
  f.sx[0] = f.x;
  f.sz[0] = f.z;
  let pa = f.a + Math.PI;
  for (let j = 1; j < SPINE; j++) {
    let a = Math.atan2(f.sz[j] - f.sz[j - 1], f.sx[j] - f.sx[j - 1]);
    a = pa + clamp(wrapAngle(a - pa), -0.085, 0.085);
    pa = a;
    f.sx[j] = f.sx[j - 1] + Math.cos(a) * seg;
    f.sz[j] = f.sz[j - 1] + Math.sin(a) * seg;
  }
  if (f.y > -0.11 && Math.random() < dt * (1.2 + f.sp * 9)) {
    const j = SPINE - 1;
    ripple(f.sx[j], f.sz[j], 0.045, 0.0028 * (1 + f.sp * 3));
  }
}

/** Steering keeps fish off the shore; this is for the rare one that is carried into it by a hard turn. */
function stayInWater(f: Fish, dt: number) {
  const room = 0.03 - swimDist(f.x, f.z);
  if (room <= 0) return;
  const e = 0.08,
    gx = swimDist(f.x + e, f.z) - swimDist(f.x - e, f.z),
    gz = swimDist(f.x, f.z + e) - swimDist(f.x, f.z - e),
    g = Math.hypot(gx, gz) || 1,
    push = room * Math.min(1, dt * 8);
  f.x += (gx / g) * push;
  f.z += (gz / g) * push;
  // The bank gives way a little; a rock does not.
  leaveRocks(f);
}

/** Puts a fish down whole somewhere in its basin, bent if the pond asks for it, so that its tail is not on land. */
function moveHome(f: Fish) {
  let most = -Infinity;
  for (let k = 0; k < 60 && most < 0.05; k++) {
    const [x, z] = randomSpot(f.home),
      a = rand(0, TAU),
      turn = rand(-0.085, 0.085),
      sx = [x],
      sz = [z];
    let room = swimDist(x, z);
    for (let j = 1; j < SPINE && room > most; j++) {
      sx.push(sx[j - 1] - (Math.cos(a + turn * j) * f.L) / (SPINE - 1));
      sz.push(sz[j - 1] - (Math.sin(a + turn * j) * f.L) / (SPINE - 1));
      room = Math.min(room, swimDist(sx[j], sz[j]));
    }
    if (room <= most) continue;
    most = room;
    Object.assign(f, { x, z, a, bend: 0 });
    f.sx.set(sx);
    f.sz.set(sz);
  }
}

/** The basin a fish is in, or 0. One whose head is over the bank for a moment belongs where its body is. */
function homeOf(f: Fish) {
  const here = basinAt(f.x, f.z);
  if (here || besideRocks(f.x, f.z) < 0 || swimDist(f.x, f.z) < -0.15) return here;
  for (let j = 1; j < SPINE; j++) {
    const there = basinAt(f.sx[j], f.sz[j]);
    if (there) return there;
  }
  return 0;
}

/**
 * Gives every fish the basin it is in, after the ponds or the rocks changed: basins are numbered anew each time. Fish
 * left on land or in a rock move to the pond with the most room. `spread` shares all of them out by the size of the
 * ponds, moving no more than it must.
 */
export function settleFish(spread = false) {
  for (const f of fish) f.home = homeOf(f);
  if (spread) {
    const share: Record<number, number> = {};
    for (let n = fish.length; n--;) {
      const id = roomiest((b) => share[b] ?? 0);
      share[id] = (share[id] ?? 0) + 1;
    }
    for (const f of fish) if (!(share[f.home]-- > 0)) f.home = 0;
  }
  for (const f of fish) {
    if (!f.home) {
      f.home = roomiest();
      moveHome(f);
      f.goal = randomSpot(f.home);
    } else if (basinAt(f.goal[0], f.goal[1]) !== f.home) f.goal = randomSpot(f.home);
  }
  for (const f of pond.fry) {
    const m = fish.find((o) => o.id === f.mom);
    if (!m) continue;
    f.home = m.home;
    if (homeOf(f) === m.home) continue;
    // Along her back, where there is water for sure.
    const j = 3 + f.slot * 3;
    for (let k = 0; k < SPINE; k++) {
      const at = j + (k * f.L) / m.L,
        o = at | 0;
      f.sx[k] = mix(m.sx[o], m.sx[o + 1], at - o);
      f.sz[k] = mix(m.sz[o], m.sz[o + 1], at - o);
    }
    const a = Math.atan2(m.sz[j - 1] - m.sz[j], m.sx[j - 1] - m.sx[j]);
    Object.assign(f, { x: f.sx[0], z: f.sz[0], a, bend: 0 });
  }
}

export function syncFry() {
  const per = graphics.leaves < 1 ? 2 : 3,
    cap = graphics.leaves < 1 ? 6 : 15,
    want: [Fish & { id: number }, number][] = [];
  if (settings.fry)
    for (const f of fish)
      if (f.id != null && pets[f.id].meals >= GROWN)
        for (let i = 0; i < per && want.length < cap; i++) want.push([f as Fish & { id: number }, i]);
  pond.fry = want.map(([m, i]) => {
    let o = pond.fry.find((q) => q.mom === m.id && q.slot === i);
    if (!o) {
      o = makeFish(20 + m.id * 3 + i, m.home);
      const k = [m.kind, m.kind, (m.kind + 2) % 6][i];
      Object.assign(o, {
        id: null,
        mom: m.id,
        slot: i,
        L0: 0.115 + 0.018 * i,
        L: 0.03,
        kind: k,
        seed: (m.seed * 3 + i * 0.31) % 1,
        x: m.x - Math.cos(m.a) * 0.3,
        z: m.z - Math.sin(m.a) * 0.3,
        a: m.a,
      });
      for (let j = 0; j < SPINE; j++) {
        o.sx[j] = o.x - Math.cos(o.a) * 0.004 * j;
        o.sz[j] = o.z - Math.sin(o.a) * 0.004 * j;
      }
    }
    return o;
  });
}

function ate(f: Fish) {
  if (f.id == null) return;
  const p = pets[f.id];
  p.meals++;
  emit('petsChanged');
  if (p.meals === GROWN && settings.fry) {
    syncFry();
    emit('grownUp', p.name);
    found('fry');
  }
  emit('fed', f.id);
}

export function setFish(n: number) {
  while (fish.length > n) fish.pop();
  while (fish.length < n) fish.push(makeFish(fish.length));
}

/** Repaints one named fish after its pattern changed. */
export function refreshPet(id: number) {
  const f = fish.find((q) => q.id === id);
  if (f) {
    f.kind = pets[id].kind;
    f.seed = pets[id].seed;
  }
}
