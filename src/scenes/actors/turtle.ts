/** A pond turtle: domed shell with a flared rim, lined skin, clawed feet. Modelled in units of half a shell length. */
import { frameOf, offset } from '@/domain/animals/frame';
import { turtle } from '@/domain/animals/turtle';
import { gl } from '@/engine/gpu';
import { drawMesh, mesh } from '@/engine/mesh';
import {
  type Part,
  blob,
  byPlace,
  cast,
  critters,
  label,
  limb,
  sculpt,
  sculptInto,
  place,
  sheet,
  stamp,
} from './sculpt';
import { type Vec, type Vec3, TAU, ellipsoid, mix, normalize, once, smoothMin, smoothstep } from '@/shared/math';

const KIND = 8,
  SHELL = 0,
  BELLY = 1,
  HEAD = 2,
  LIMB = 3,
  CLAW = 4,
  EYE = 5,
  NECK = 6;
/** Half the length of the shell. */
const SIZE = 0.076;

const X: Vec3 = [1, 0, 0],
  Y: Vec3 = [0, 1, 0],
  S: Vec3 = [0, 0, 1];

/** Outline of the shell seen from above, a little wider at the back. */
const rim = (angle: number, r: number): [number, number] => {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    notch = 1 + 0.016 * smoothstep(0.9, 1, r) * smoothstep(0.1, -0.8, c) * Math.cos(angle * 24);
  return [c * 0.99 * r * notch, s * (0.79 - 0.05 * c) * r * notch];
};

const shell = once(() =>
  cast(1200, () => {
    const from = critters.n;
    sheet(
      18,
      44,
      (u, v) => {
        const [x, z] = rim(v * TAU, u),
          dome = 0.52 * Math.max(0, 1 - u ** 2.5) ** 0.72,
          keel = 0.028 * Math.exp(-((z / 0.075) ** 2)) * (1 - u * u);
        return [x, dome + keel + 0.035 * smoothstep(0.84, 1, u) - 0.03, z];
      },
      [0, -0.4, 0],
    );
    label(from, KIND, SHELL, byPlace);
    const under = critters.n;
    sheet(
      5,
      44,
      (u, v) => {
        const [x, z] = rim(v * TAU, 1 - u);
        return [x, mix(0.005, -0.125, smoothstep(0, 0.45, u)), z];
      },
      [0, 0.5, 0],
    );
    label(under, KIND, BELLY, byPlace);
  }),
);

const skull = once(() =>
  sculpt(26, 26, [0.02, 0, 0], (p) => {
    let d = smoothMin(
      ellipsoid(p, [-0.02, 0.01, 0], [0.25, 0.155, 0.175]),
      ellipsoid(p, [0.17, 0, 0], [0.165, 0.115, 0.115]),
      0.09,
    );
    d = smoothMin(d, ellipsoid(p, [0.02, -0.075, 0], [0.24, 0.085, 0.135]), 0.05);
    for (const z of [1, -1]) d = smoothMin(d, ellipsoid(p, [0.115, 0.07, z * 0.09], [0.085, 0.06, 0.055]), 0.05);
    return d;
  }),
);

const eyeball = once(() =>
  cast(120, () => {
    const from = critters.n;
    blob([0, 0, 0], S, Y, X, 0.03, 0.047, 0.05, KIND, 0, 0, 8, 12);
    label(from, KIND, EYE);
  }),
);

/** A leg lies along x, from the shoulder outwards; the foot is flat and carries claws. */
const leg = (front: boolean) =>
  cast(620, () => {
    const from = critters.n,
      reach = front ? 0.56 : 0.46;
    limb(
      [
        [-0.12, 0.02, 0],
        [0.14, 0.035, front ? -0.03 : 0.02],
        [0.32, -0.01, front ? 0.02 : -0.02],
        [reach, -0.07, front ? 0.03 : -0.05],
      ],
      front ? [0.15, 0.142, 0.115, 0.085] : [0.17, 0.165, 0.12, 0.085],
    );
    label(from, KIND, LIMB, (d, o) => [d[o + 6] * 0.8, d[o + 7], front ? 1 : 2]);
    const foot = critters.n,
      c: Vec3 = [reach + 0.055, -0.085, front ? 0.03 : -0.05],
      w = front ? 0.115 : 0.135;
    blob(c, X, Y, S, 0.135, 0.04, w, KIND, 0, 0, 8, 14);
    label(foot, KIND, LIMB, (d, o) => [0.8 + (d[o] - c[0]) * 1.2, d[o + 2] * 2.2 + 0.3, front ? 1 : 2]);
    for (let i = 0; i < (front ? 5 : 4); i++) {
      const claw = critters.n,
        a = (i / (front ? 4 : 3) - 0.5) * 1.5,
        dx = Math.cos(a),
        dz = Math.sin(a);
      sheet(3, 6, (u, v) => {
        const r = 0.021 * (1 - u * 0.93),
          q = v * TAU;
        return [
          c[0] + dx * (0.105 + u * 0.1) - dz * Math.cos(q) * r,
          c[1] - 0.004 - u * u * 0.03 + Math.sin(q) * r,
          c[2] + dz * (w * 0.8 + u * 0.1) + dx * Math.cos(q) * r,
        ];
      });
      label(claw, KIND, CLAW);
    }
  });
const legs = once(() => [leg(true), leg(false)] as const);

/** Models the turtle ahead of time; doing it on the first frame would cause a hitch. */
export const turtleShapes = () => void [shell(), skull(), eyeball(), legs()];

export const turtleMesh = mesh(4200);
const turtlePart: Part = { m: turtleMesh, i: null };
let pose: number[] = [];

export function buildTurtle() {
  const t = turtle,
    now = [...t.p, t.yaw, t.pit, t.e, t.look, t.ph];
  // It sits still most of the time.
  if (now.every((v, i) => Math.abs(v - pose[i]) < 5e-4)) return;
  pose = now;
  const [F, U, W] = frameOf(t.yaw, t.pit),
    { e, p } = t,
    swim = t.st === 'swim' ? 1 : t.st === 'bask' || t.st === 'hide' ? 0 : 0.6,
    at = (a: number, b: number, d: number) => offset(p, F, U, W, a * SIZE, b * SIZE, d * SIZE);
  sculptInto(turtlePart, () => {
    stamp(shell(), p, F, U, W, SIZE);

    /* Head and neck slide out of the shell together. On land the neck is raised to look around. */
    const look = t.look * (1 - swim),
      raise = (1 - swim) * e,
      HF = normalize(F.map((v, i) => v * Math.cos(look) + W[i] * Math.sin(look) + U[i] * 0.16 * raise)),
      HS = normalize(
        [HF[2] * U[1] - HF[1] * U[2], HF[0] * U[2] - HF[2] * U[0], HF[1] * U[0] - HF[0] * U[1]].map((v) => -v),
      ),
      HU = [HS[1] * HF[2] - HS[2] * HF[1], HS[2] * HF[0] - HS[0] * HF[2], HS[0] * HF[1] - HS[1] * HF[0]].map((v) => -v),
      up = HU[0] * U[0] + HU[1] * U[1] + HU[2] * U[2] < 0 ? HU.map((v) => -v) : HU,
      base = at(0.62, 0.06, 0),
      far = mix(0.05, 0.62, e),
      head = offset(base, HF, up, HS, far * SIZE, (0.03 + 0.13 * raise) * SIZE, 0),
      from = critters.n;
    limb(
      [
        at(0.45, 0.02, 0),
        base,
        base.map((v, i) => mix(v, head[i], 0.55) + U[i] * 0.02 * SIZE),
        offset(head, HF, up, HS, -0.12 * SIZE, -0.01 * SIZE, 0),
      ],
      [0.2, 0.19, 0.155, 0.135].map((r) => r * SIZE),
    );
    label(from, KIND, NECK);
    place(skull(), head, HF, up, HS, SIZE, 1, HEAD, 0, 1, 1, KIND);
    for (const d of [1, -1])
      stamp(
        eyeball(),
        offset(head, HF, up, HS, 0.128 * SIZE, 0.062 * SIZE, d * 0.128 * SIZE),
        HF,
        up,
        flip(HS, d),
        SIZE,
      );

    for (const front of [true, false])
      for (const d of [1, -1]) {
        // Opposite legs push together.
        const stroke = Math.sin(t.ph + (front === d > 0 ? 0 : Math.PI)) * swim,
          angle = (front ? 0.62 : -0.8) + stroke * (front ? 0.75 : -0.6),
          lift = swim ? Math.cos(t.ph + (front === d > 0 ? 0 : Math.PI)) * 0.22 * swim : 0,
          LF = normalize(F.map((v, i) => W[i] * d * Math.cos(angle) + v * Math.sin(angle) + U[i] * lift)),
          LS = normalize(F.map((v, i) => -W[i] * d * Math.sin(angle) + v * Math.cos(angle)));
        stamp(
          legs()[front ? 0 : 1],
          at(front ? 0.6 : -0.66, -0.03, d * mix(0.26, front ? 0.56 : 0.5, e)),
          LF,
          U,
          LS,
          SIZE * mix(0.72, 1, e),
        );
      }
    const tail = critters.n;
    limb(
      [at(-0.8, 0.0, 0), at(-0.95, -0.02, 0.02), at(-1.08 - 0.05 * e, -0.05, 0.05), at(-1.12 - 0.12 * e, -0.07, 0.1)],
      [0.085, 0.07, 0.04, 0.012].map((r) => r * SIZE),
    );
    label(tail, KIND, LIMB, (d, o) => [d[o + 6], d[o + 7], 3]);
  });
}

const flip = (v: Vec, d: number) => v.map((q) => q * d);

export function drawTurtle() {
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  drawMesh(turtleMesh);
  gl.disable(gl.BLEND);
}
