/** A common kingfisher: big head, dagger bill, short tail. Modelled in units of about half its body length. */
import { bird, birdOn } from '@/domain/animals/bird';
import { frameOf, offset } from '@/domain/animals/frame';
import { world } from '@/domain/world';
import { type Vec, type Vec3, TAU, ellipsoid, mix, once, smoothMin, smoothstep } from '@/shared/math';
import { blob, byPlace, cast, critters, label, limb, place, sculpt, sheet, stamp } from './sculpt';

const KIND = 9,
  BODY = 0,
  EYE = 1,
  WING = 2,
  HEAD = 3,
  BILL = 4,
  PREY = 5,
  TAIL = 6,
  FOOT = 7,
  FOLDED = 8;
const SIZE = 0.068;

const X: Vec3 = [1, 0, 0],
  Y: Vec3 = [0, 1, 0],
  S: Vec3 = [0, 0, 1];

const torso = once(() =>
  sculpt(34, 30, [0, 0, 0], (p) => {
    let d = smoothMin(
      ellipsoid(p, [-0.02, 0, 0], [0.88, 0.53, 0.5]),
      ellipsoid(p, [0.32, -0.1, 0], [0.52, 0.52, 0.48]),
      0.25,
    );
    d = smoothMin(d, ellipsoid(p, [-0.72, 0.09, 0], [0.5, 0.25, 0.27]), 0.3);
    return smoothMin(d, ellipsoid(p, [0.6, 0.27, 0], [0.4, 0.38, 0.38]), 0.25);
  }),
);
const skull = once(() =>
  sculpt(32, 32, [0, 0, 0], (p) => {
    let d = smoothMin(
      ellipsoid(p, [0.02, 0.03, 0], [0.48, 0.4, 0.37]),
      ellipsoid(p, [-0.26, -0.03, 0], [0.42, 0.4, 0.37]),
      0.2,
    );
    d = smoothMin(d, ellipsoid(p, [0.4, -0.055, 0], [0.26, 0.15, 0.135]), 0.16);
    return d;
  }),
);

/** Bill and eyes belong to the head. */
const face = once(() =>
  cast(420, () => {
    const bill = critters.n;
    sheet(
      10,
      14,
      (u, v) => {
        const q = v * TAU,
          r = 0.115 * (1 - u) ** 0.8 + 0.003;
        return [0.5 + u * 1.22, -0.06 - 0.03 * u + Math.sin(q) * r * 1.12, Math.cos(q) * r * 0.86];
      },
      [0.9, -0.07, 0],
    );
    label(bill, KIND, BILL, byPlace);
    for (const d of [1, -1]) {
      const eye = critters.n;
      blob([0.175, 0.055, d * 0.335], [0.25, 0.1, d], Y, X, 0.045, 0.082, 0.085, KIND, 0, 0, 8, 12);
      label(eye, KIND, EYE);
    }
  }),
);

/** A closed wing: a leaf-shaped shield over the flank, with the long feathers crossing over the rump. */
const foldedWing = once(() =>
  cast(420, () => {
    const from = critters.n;
    sheet(
      16,
      12,
      (u, v) => {
        const x = mix(0.74, -1.2, u),
          half = 0.4 * Math.sin(Math.min(1, u * 1.9 + 0.12) * Math.PI * 0.5) * (1 - smoothstep(0.35, 1, u) * 0.93),
          a = (v - 0.5) * 2,
          bulge = Math.sqrt(Math.max(0, 1 - a * a));
        return [
          x,
          0.1 + a * half + 0.08 * u + 0.05 * Math.sin(u * 3),
          mix(0.39, 0.13, smoothstep(0.35, 1, u) ** 1.2) * (1 - 0.18 * a * a) +
            bulge * 0.085 +
            0.02 -
            0.12 * (1 - u) ** 6,
        ];
      },
      [-0.2, 0.1, -1],
    );
    label(from, KIND, FOLDED, (d, o) => [d[o + 6], d[o + 7], 0]);
  }),
);
const foot = once(() =>
  cast(700, () => {
    const from = critters.n,
      ankle: Vec3 = [0, -0.12, 0];
    limb([[0, 0.14, 0], [0.01, 0.02, 0], ankle], [0.036, 0.03, 0.03]);
    for (const [x, z] of [
      [0.2, -0.05],
      [0.2, 0.05],
      [-0.12, 0],
    ])
      limb([ankle, [x * 0.55, -0.135, z * 0.8], [x, -0.175, z]], [0.028, 0.026, 0.01]);
    label(from, KIND, FOOT);
  }),
);
const prey = once(() =>
  cast(200, () => {
    const from = critters.n;
    blob([0, 0, 0], X, Y, S, 0.5, 0.13, 0.07, KIND, 0, 0, 10, 10);
    sheet(3, 6, (u, v) => [-0.46 - u * 0.17, (v - 0.5) * (0.08 + u * 0.3), 0]);
    label(from, KIND, PREY, byPlace);
  }),
);
export const birdShapes = () => void [torso(), skull(), face(), foldedWing(), foot(), prey()];

export function buildBird() {
  if (!birdOn()) return;
  const b = bird,
    sit = b.st === 'sit',
    [F, U, W] = frameOf(b.yaw, b.pit),
    breath = sit ? 1 + 0.012 * Math.sin(world.time * 4.5) : 1,
    p = b.p,
    at = (x: number, y: number, z: number) => offset(p, F, U, W, x * SIZE, y * SIZE, z * SIZE);
  place(torso(), p, F, U, W, SIZE, breath, BODY, 0, 1, 1, KIND);

  /* Perched, the head stays level while the body leans back. In flight it stretches forward. */
  const [HF, HU, HS] = sit ? frameOf(b.yaw, 0.04 + 0.05 * Math.sin(world.time * 0.9)) : [F, U, W],
    head = sit ? at(0.76, 0.36, 0) : at(0.86, 0.2, 0);
  place(skull(), head, HF, HU, HS, SIZE, 1, HEAD, 0, 1, 1, KIND);
  stamp(face(), head, HF, HU, HS, SIZE);
  if (b.carry) stamp(prey(), offset(head, HF, HU, HS, 1.32 * SIZE, -0.09 * SIZE, 0), HS, HU, HF, SIZE);

  /* Tail: a short wedge that fans out in flight */
  const spread = sit ? 0.13 : 0.3,
    tail = critters.n;
  sheet(5, 8, (u, v) => {
    const a = (v - 0.5) * 2;
    return at(-0.92 - u * (0.5 - 0.06 * a * a), 0.12 - 0.05 * u - 0.03 * a * a, a * (0.1 + u * spread));
  });
  label(tail, KIND, TAIL);

  if (sit)
    for (const d of [1, -1]) {
      stamp(foldedWing(), p, F, U, side(W, d), SIZE, breath);
      // Feet hold on straight below, whatever the body does.
      const [G, V, H] = frameOf(b.yaw, 0);
      stamp(foot(), offset(p, G, V, H, -0.02 * SIZE, -0.66 * SIZE, d * 0.13 * SIZE), G, V, H, SIZE);
    }
  else
    for (const d of [1, -1]) {
      const beat = Math.sin(b.ph) * 0.95 + 0.18,
        late = Math.sin(b.ph - 0.75) * 0.95 + 0.1,
        wing = critters.n;
      // The hand follows the arm, so the wing bends as it beats.
      sheet(16, 10, (u, v) => {
        const arm = Math.min(u, 0.42),
          hand = u - arm,
          y = Math.sin(beat) * arm + Math.sin(late) * hand,
          z = Math.cos(beat) * arm + Math.cos(late) * hand,
          chord = 0.92 * (1 - 0.3 * u) * Math.sqrt(Math.max(0, 1 - u ** 5)) + 0.05,
          lead = 0.42 + 0.22 * Math.sin(u * 2.6) - 0.62 * u * u;
        return at(
          lead - v * chord,
          0.24 + y * 2.35 - 0.1 * v * v + 0.06 * Math.sin(v * Math.PI),
          d * (0.26 + z * 2.35),
        );
      });
      label(wing, KIND, WING);
    }
}

const side = (v: Vec, d: number) => v.map((q) => q * d);
