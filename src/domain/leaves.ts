/** Leaves and petals: falling, drifting on the water, and the gusts that clear it. */
import { hangers } from '@/domain/anchors';
import { fish } from '@/domain/fish';
import { DECK_Y, onDeck, randomSpot, shoreDist } from '@/domain/pond';
import { TIERS, quality } from '@/domain/quality';
import { hasPetals, settings } from '@/domain/settings';
import { ground, mound } from '@/domain/terrain';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { TAU, linearRgb, mix3, rand, scale3 } from '@/shared/math';

export interface Leaf {
  pet: boolean;
  mp: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  spin: number;
  ph: number;
  fr: number;
  am: number;
  sz: number;
  w: number;
  vf: number;
  c: number[];
  st: number;
  life: number;
  flat: number;
  roll: number;
  tum: number;
  dx: number;
  dz: number;
}
export const drift = {
  raft: 0.35,
  raftTimer: rand(240, 300),
  clearing: 0,
  x: 0,
  z: 0,
  gust: 0,
  gustTimer: rand(8, 14),
  gustLeft: 0,
  leaves: [] as Leaf[],
  nextLeaf: 0.6,
  petals: 0,
};

export const MAPLE_COLORS = [
  linearRgb(204, 36, 22),
  linearRgb(226, 74, 26),
  linearRgb(238, 140, 40),
  linearRgb(170, 24, 24),
  linearRgb(206, 176, 60),
];

export const MAX_LEAVES = 48;

export const MAX_PETALS = 420;

/* Petals gather on the water, then the wind clears them every 4 to 5 minutes */
export function raftClear() {
  if (hasPetals() && drift.clearing <= 0) {
    drift.clearing = 13;
    drift.raftTimer = rand(240, 300);
  }
}

export function stepRaft(dt: number) {
  if (!hasPetals()) return;
  drift.raftTimer -= dt;
  if (drift.raftTimer < 0) raftClear();
  const out = drift.clearing > 0;
  drift.clearing = Math.max(0, drift.clearing - dt);
  const k = out ? Math.min(1, (13 - drift.clearing) / 2.5) : 0;
  drift.x += dt * (0.0075 + k * 0.2);
  drift.z += dt * (-0.003 + k * 0.03);
  if (out) drift.raft = Math.max(0.04, drift.raft - dt * 0.085);
  else drift.raft = Math.min(1, drift.raft + dt / 235);
  if (out)
    for (const l of drift.leaves)
      if (l.pet && l.st === 1) {
        l.dx += (0.24 - l.dx) * dt * 0.8;
        l.life = Math.min(l.life, drift.clearing + rand(0, 2));
      }
}

const LEAF_COLORS = [
  [206, 176, 58],
  [178, 186, 70],
  [190, 128, 48],
  [150, 92, 44],
  [214, 150, 52],
  [146, 160, 62],
].map((c) => linearRgb(c[0], c[1], c[2]));

function spawnLeaf(): Leaf | null {
  if (settings.theme === 'winter') return null;
  const mp = settings.theme === 'autumn',
    pet = hasPetals();
  if (
    pet
      ? drift.petals >= (mp ? 80 : MAX_PETALS) * TIERS[quality.tier].pet
      : drift.leaves.length - drift.petals >= MAX_LEAVES
  )
    return null;
  if (pet) drift.petals++;
  let x, y, z;
  if (Math.random() < (pet ? 0.55 : 0.4) && hangers.length) [x, y, z] = hangers[(Math.random() * hangers.length) | 0];
  else {
    x = rand(-2.3, 2.2);
    z = rand(-4.6, -2.1);
    y = rand(2.7, 3.2);
  }
  if (pet) {
    x += rand(-0.15, 0.15);
    z += rand(-0.15, 0.15);
  }
  const pk = settings.theme === 'sakura',
    c = mp
      ? MAPLE_COLORS[(Math.random() * 5) | 0]
      : pk
        ? mix3(linearRgb(252, 212, 224), linearRgb(240, 150, 180), Math.random())
        : LEAF_COLORS[(Math.random() * LEAF_COLORS.length) | 0];
  const l = {
    pet,
    mp,
    x,
    y,
    z,
    yaw: rand(0, TAU),
    spin: rand(-1.1, 1.1),
    ph: rand(0, TAU),
    fr: rand(2.1, 3.4),
    am: pk ? rand(0.3, 0.7) : rand(0.5, 1.0),
    sz: pk ? rand(0.022, 0.032) : mp ? rand(0.042, 0.062) : rand(0.075, 0.135),
    w: pk ? 0.95 : mp ? 0.36 : rand(0.62, 0.86),
    vf: pk ? rand(0.24, 0.42) : rand(0.34, 0.56),
    c: scale3(c, rand(0.75, 1.1)),
    st: 0,
    life: rand(22, 40),
    flat: 0,
    roll: rand(0, TAU),
    tum: Math.random() < (pk ? 0.6 : 0.25) ? rand(2, 4) : 0,
    dx: 0,
    dz: 0,
  };
  drift.leaves.push(l);
  return l;
}

export function stepLeaves(dt: number) {
  {
    const sk = hasPetals() && settings.gusts && settings.wind > 0.05 && settings.leaves > 0.01;
    drift.gustTimer -= dt;
    if (sk && drift.gustTimer < 0) {
      drift.gustLeft = rand(4.5, 7);
      drift.gustTimer = rand(20, 38);
    }
    drift.gustLeft = Math.max(0, drift.gustLeft - dt, hasPetals() && drift.clearing > 8 ? 0.5 : 0);
    drift.gust += ((sk && drift.gustLeft > 0 ? 1 : 0) - drift.gust) * Math.min(1, dt * 1.3);
    if (drift.gust > 0.05) {
      let n = dt * (settings.theme === 'autumn' ? 9 : 34) * drift.gust * settings.leaves;
      n = (n | 0) + (Math.random() < n % 1 ? 1 : 0);
      while (n--) {
        const l = spawnLeaf();
        if (l) {
          l.x = rand(-3.4, 1.6);
          l.y = rand(0.9, 3);
          l.z = rand(-5, -2.1);
          l.life = rand(9, 20);
        }
      }
    }
  }
  drift.nextLeaf -= dt;
  if (drift.nextLeaf < 0) {
    if (settings.leaves > 0.01) {
      spawnLeaf();
      if (Math.random() < 0.18) spawnLeaf();
    }
    drift.nextLeaf =
      (settings.theme === 'sakura'
        ? rand(0.06, 0.24)
        : settings.theme === 'autumn'
          ? rand(0.3, 1.1)
          : rand(0.7, 3) * (world.raining ? 0.65 : 1)) / Math.max(0.1, settings.leaves);
  }
  for (const l of drift.leaves) {
    if (l.st === 0) {
      l.ph += l.fr * dt;
      l.yaw += l.spin * dt;
      l.roll += l.tum * dt;
      const s = Math.sin(l.ph),
        wd = (0.1 + 0.1 * Math.sin(world.time * 0.5) + drift.gust * (0.75 + 0.25 * Math.sin(l.ph))) * settings.wind;
      l.x += (Math.cos(l.yaw) * Math.cos(l.ph) * l.am + wd) * dt;
      l.z += (Math.sin(l.yaw) * Math.cos(l.ph) * l.am * 0.8 + 0.04) * dt;
      l.y -= l.vf * (0.55 + 0.75 * s * s + (world.raining ? 0.5 : 0)) * dt;
      const w = shoreDist(l.x, l.z),
        dk = onDeck(l.x, l.z),
        g = dk ? DECK_Y + 0.006 : w > 0 ? 0.006 : ground(l.x, l.z) + mound(l.x, l.z) + 0.02;
      if (l.y <= g) {
        l.y = g;
        l.st = w > 0 && !dk ? 1 : 2;
        if (l.st === 1) {
          if (l.pet) {
            if (Math.random() < 0.35) ripple(l.x, l.z, 0.022, 0.004);
          } else {
            ripple(l.x, l.z, 0.05, 0.009);
            emit('plop', l.x, 0.018);
          }
          l.dx = Math.cos(l.yaw) * 0.05;
          l.dz = Math.sin(l.yaw) * 0.04;
        } else l.life *= 0.6;
      }
    } else {
      l.flat = Math.min(1, l.flat + dt * 3);
      l.life -= dt;
      if (l.st === 1) {
        l.dx += (0.012 * Math.sin(world.time * 0.13 + l.ph) - l.dx) * dt * 0.5;
        l.dz += (0.01 * Math.cos(world.time * 0.11 + l.ph) - l.dz) * dt * 0.5;
        for (const f of fish) {
          const a = l.x - f.x,
            b = l.z - f.z,
            d = Math.hypot(a, b);
          if (d < 0.16 && f.y > -0.13) {
            l.dx += (a / (d || 1)) * dt * 0.25;
            l.dz += (b / (d || 1)) * dt * 0.25;
            l.spin += dt * 0.5;
          }
        }
        if (shoreDist(l.x, l.z) < 0.12) {
          l.dx *= 0.9;
          l.dz *= 0.9;
          const e = 0.06;
          l.dx += (shoreDist(l.x + e, l.z) - shoreDist(l.x - e, l.z)) * dt * 0.3;
          l.dz += (shoreDist(l.x, l.z + e) - shoreDist(l.x, l.z - e)) * dt * 0.3;
        }
        l.x += l.dx * dt;
        l.z += l.dz * dt;
        l.yaw += l.spin * 0.06 * dt;
      }
    }
  }
  drift.leaves = drift.leaves.filter((l) => {
    if (l.life > 0) return true;
    if (l.pet) drift.petals--;
    return false;
  });
}

/** Puts a few leaves on the water and in the air, so the pond never starts empty. */
export function scatterLeaves() {
  if (settings.leaves <= 0.01) return;
  const theme = settings.theme;
  for (let i = 0; i < (theme === 'sakura' ? 70 : theme === 'autumn' ? 26 : 7); i++) {
    const l = spawnLeaf();
    if (!l) break;
    const [x, z] = randomSpot();
    Object.assign(l, { x, z, y: 0.006, st: 1, flat: 1, life: rand(8, 36) });
  }
  for (let i = 0; i < (theme === 'sakura' ? 24 : theme === 'autumn' ? 12 : 4); i++) {
    const l = spawnLeaf();
    if (l) l.y = rand(0.5, 2.4);
  }
}

/** The old leaves fade out while the new season sheds its first ones. */
export function changeSeasonLeaves() {
  if (hasPetals()) {
    drift.gustTimer = 2.5;
    drift.raft = 0.35;
    drift.raftTimer = rand(240, 300);
  }
  for (const l of drift.leaves) l.life = Math.min(l.life, rand(0.5, 4));
  if (settings.leaves <= 0.01) return;
  for (let i = 0; i < (settings.theme === 'sakura' ? 90 : settings.theme === 'autumn' ? 34 : 8); i++) {
    const l = spawnLeaf();
    if (!l) break;
    if (i % 2) {
      const [x, z] = randomSpot();
      Object.assign(l, { x, z, y: 0.006, st: 1, flat: 1 });
    } else l.y = rand(0.4, 2.6);
  }
}
