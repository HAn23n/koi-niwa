/** Cat on the bridge: watches the fish, naps, and now and then dips a paw. */
import { frameOf, offset } from '@/domain/animals/frame';
import { found } from '@/domain/book';
import { type Fish, fish } from '@/domain/fish';
import { deckPoint, onDeck } from '@/domain/pond';
import { settings } from '@/domain/settings';
import { ripple, world } from '@/domain/world';
import { emit } from '@/domain/events';
import { clamp, mix, rand, smoothstep, wrapAngle } from '@/shared/math';

export const CAT_YAW = 2.22;

export const CAT_SIZE = 0.136;

export const CAT_POS = deckPoint(0.41, 0.7);

export const cat = {
  a: 0,
  hy: 0,
  hp: 0.2,
  hr: 0,
  rl: 0,
  tw: 0,
  bl: 0,
  hap: 0,
  nb: 3,
  dip: 0,
  kb: 0,
  ka: 0,
  up: 0,
  ds: 0,
  t: rand(50, 90),
  sw: 0,
  rt: 6,
  k: 0,
};

const catOn = () => settings.cat && !world.raining && !(settings.theme === 'winter' && settings.weather === 'rain');

export function catTap() {
  cat.tw = 1.2;
  cat.hap = 2.4;
  cat.rl = Math.random() < 0.5 ? 0.24 : -0.24;
  cat.rt = 3;
  emit('purr', CAT_POS[0]);
  found('cat');
  emit('hearts', [CAT_POS[0], CAT_POS[1] + 0.26, CAT_POS[2]]);
}

export function stepCat(dt: number) {
  const c = cat;
  c.a = clamp(c.a + (catOn() ? dt * 0.9 : -dt * 0.9), 0, 1);
  if (c.a <= 0) return;
  c.tw = Math.max(0, c.tw - dt);
  c.bl = Math.max(0, c.bl - dt);
  c.hap = Math.max(0, c.hap - dt);
  c.nb -= dt;
  c.rt -= dt;
  if (c.nb < 0) {
    c.bl = 0.2;
    c.nb = rand(2.5, 6);
    if (Math.random() < 0.3) c.tw = Math.max(c.tw, 0.4);
  }
  if (c.rt < 0) {
    c.rl = Math.random() < 0.45 ? rand(0.14, 0.26) * (Math.random() < 0.5 ? 1 : -1) : 0;
    c.rt = rand(3, 8);
  }
  let b = 9,
    g: Fish | null = null;
  for (const f of fish) {
    const d = Math.hypot(f.x - CAT_POS[0], f.z - CAT_POS[2] - 0.5);
    if (d < b && !onDeck(f.x, f.z)) {
      b = d;
      g = f;
    }
  }
  let yw = -0.12,
    pt = 0.24;
  if (g && b < 2.1 && c.hap <= 0) {
    yw = clamp(wrapAngle(Math.atan2(g.z - CAT_POS[2], g.x - CAT_POS[0]) - CAT_YAW), -0.75, 0.62);
    pt = clamp(0.22 - 0.2 * (1.3 - b), -0.02, 0.22);
  }
  if (c.kb > 0.05) {
    yw = mix(yw, -0.3, c.kb);
    pt = mix(pt, -0.24, c.kb);
  }
  if (c.hap > 0) pt = 0.34;
  const k_ = Math.min(1, dt * 2.6);
  c.hy += (yw - c.hy) * k_;
  c.hp += (pt - c.hp) * k_;
  c.hr += (c.rl - c.hr) * k_;
  c.sw += dt * (1.2 + (b < 0.7 ? 1.5 : 0));
  c.t -= dt;
  if (c.ds === 0) {
    if (c.t < 0 && c.a > 0.9) {
      c.ds = 1;
      c.k = 0;
    }
  } else {
    c.k += dt * 0.86;
    const k = c.k;
    c.kb = smoothstep(0, 1.4, k) * (1 - smoothstep(3.6, 5.2, k));
    c.ka = smoothstep(1.05, 1.8, k) * (1 - smoothstep(3.15, 3.8, k));
    c.up = k > 1.8 && k < 3.1 ? Math.sin(((k - 1.8) / 0.65) * Math.PI) ** 2 * 0.34 : 0;
    c.dip = c.kb;
    if ((k > 1.75 && c.ds === 1) || (k > 2.42 && c.ds === 2)) {
      const w = catPaw();
      ripple(w[0], w[2], 0.05, -0.035);
      emit('plop', w[0], 0.12);
      if (c.ds === 1) found('paw');
      else
        for (const f of fish)
          if (Math.hypot(f.x - w[0], f.z - w[2]) < 0.55) {
            f.sp += 0.25;
            f.gt = 0;
          }
      c.ds++;
    }
    if (k > 5.2) {
      c.ds = 0;
      c.kb = c.ka = c.up = c.dip = 0;
      c.t = rand(70, 150);
    }
  }
}

export const catPaw = () => {
  const [F, U, S_] = frameOf(CAT_YAW, 0);
  return offset(CAT_POS, F, U, S_, CAT_SIZE * 1.86, -0.17, -CAT_SIZE * 0.74);
};
