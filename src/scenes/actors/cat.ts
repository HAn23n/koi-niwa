/** Cat geometry: one smooth sculpted skin, two-bone legs and shells of fur. */
import { CAT_POS, CAT_SIZE, CAT_YAW, cat } from '@/domain/animals/cat';
import { frameOf, offset } from '@/domain/animals/frame';
import { graphics } from '@/domain/quality';
import { settings } from '@/domain/settings';
import { world } from '@/domain/world';
import { gl } from '@/engine/gpu';
import { STRIDE, drawMesh, mesh, vert } from '@/engine/mesh';
import { actorProgram } from '@/engine/shaders/actors';
import { COATS } from '@/engine/uniforms';
import { type Part, blob, critters, limb, place, sculpt, sculptInto, surface } from '@/scenes/actors/sculpt';
import { type Vec, TAU, clamp, ellipsoid, mix, normalize, smoothMin, smoothstep } from '@/shared/math';

const once = <T>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};

export function drawCat(fur = false) {
  gl.uniform1f(actorProgram.u.uShell, 0);
  if (cat.a > 0.99) {
    drawMesh(catPart.m);
    if (fur) {
      const n = graphics.fur;
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      for (let i = 1; i <= n; i++) {
        gl.uniform1f(actorProgram.u.uShell, i / n);
        drawMesh(catPart.m);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.uniform1f(actorProgram.u.uShell, 0);
    }
    return;
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  drawMesh(catPart.m);
  gl.disable(gl.BLEND);
}

const catPart: Part = { m: mesh(8000), i: null };

const catBody = once(() =>
  sculpt(46, 36, [-0.2, 0.48, 0], (p) => {
    let d = smoothMin(
      ellipsoid(p, [-0.72, 0.5, 0], [0.66, 0.52, 0.52]),
      ellipsoid(p, [0.3, 0.54, 0], [0.6, 0.5, 0.42]),
      0.4,
    );
    d = smoothMin(d, ellipsoid(p, [0.66, 0.78, 0], [0.32, 0.36, 0.3]), 0.25);
    for (const z of [1, -1]) {
      d = smoothMin(d, ellipsoid(p, [-0.7, 0.36, z * 0.36], [0.5, 0.37, 0.25]), 0.14);
      d = smoothMin(d, ellipsoid(p, [0.48, 0.42, z * 0.27], [0.3, 0.38, 0.19]), 0.14);
    }
    return Math.max(d, 0.02 - p[1]);
  }),
);

const catHead = once(() =>
  sculpt(46, 44, [0, -0.02, 0], (p) => {
    let d = ellipsoid(p, [-0.04, 0.04, 0], [0.56, 0.47, 0.52]);
    d = smoothMin(d, ellipsoid(p, [0.36, -0.02, 0], [0.26, 0.17, 0.13]), 0.2);
    for (const z of [1, -1]) {
      d = smoothMin(d, ellipsoid(p, [0.12, -0.14, z * 0.27], [0.32, 0.25, 0.27]), 0.18);
      d = smoothMin(d, ellipsoid(p, [0.52, -0.15, z * 0.078], [0.135, 0.095, 0.11]), 0.07);
    }
    return smoothMin(d, ellipsoid(p, [0.46, -0.255, 0], [0.12, 0.07, 0.1]), 0.07);
  }),
);

/** Sculpts the cat ahead of time; doing it on the first frame would cause a hitch. */
export const catShapes = () => void [catBody(), catHead()];

export function buildCat() {
  const c = cat;
  sculptInto(catPart, () => {
    const Z = CAT_SIZE,
      k = c.kb,
      sh = smoothstep(0, 0.72, k),
      th = 0.62 * smoothstep(0.42, 1, k),
      v = COATS[settings.coat],
      br = 1 + 0.022 * Math.sin(world.time * 2.1),
      al = c.a,
      [F0, U0, S_] = frameOf(CAT_YAW, 0),
      [F, U] = frameOf(CAT_YAW, -th),
      G = (...[a, b, d]: number[]) => offset(CAT_POS, F0, U0, S_, a * Z, b * Z, d * Z),
      ct = Math.cos(th),
      st = Math.sin(th),
      ox = 1.12 * sh,
      oy = -0.03 * st + 0.05 * Math.sin(sh * Math.PI),
      p = G(ox, oy, 0),
      at = (...[a, b, d]: number[]) => offset(p, F, U, S_, a * Z, b * Z, d * Z),
      pl = (a: number, b: number, d: number) => [ox + a * ct + b * st, oy - a * st + b * ct, d];
    const op = c.hap > 0 ? 0 : c.bl > 0 ? Math.abs(c.bl - 0.1) / 0.1 : 1;
    place(catBody(), p, F, U, S_, Z, br, 0, v, al, 1);
    const h0 = frameOf(CAT_YAW + c.hy, c.hp),
      cr = Math.cos(c.hr),
      sr = Math.sin(c.hr),
      HF = h0[0],
      HU = h0[1].map((q, i) => q * cr + h0[2][i] * sr),
      HS = h0[2].map((q, i) => q * cr - h0[1][i] * sr),
      hc = at(
        mix(0.9, 1.06, smoothstep(0.35, 1, k)),
        mix(1.2, 0.98, smoothstep(0.35, 1, k)) + 0.022 * Math.sin(world.time * 2.1),
        0.16 * k,
      ),
      HK = 0.74,
      H = (a: number, b: number, d: number) => offset(hc, HF, HU, HS, a * Z * HK, b * Z * HK, d * Z * HK);
    place(catHead(), hc, HF, HU, HS, Z * HK, 1, 1, v, al, op);
    for (const d of [1, -1]) {
      const tw = c.tw > 0 ? Math.sin(c.tw * 24 + d) * 0.3 * Math.min(1, c.tw * 2.5) : 0,
        ax = normalize([0, 1, 2].map((i) => HU[i] + HS[i] * d * (0.3 + tw) - HF[i] * (0.02 + tw * 0.5))),
        wd = normalize(
          [0, 1, 2].map((i) => HS[i] - ax[i] * (HS[0] * ax[0] + HS[1] * ax[1] + HS[2] * ax[2]) + HF[i] * -0.22 * d),
        ),
        fr = [ax[1] * wd[2] - ax[2] * wd[1], ax[2] * wd[0] - ax[0] * wd[2], ax[0] * wd[1] - ax[1] * wd[0]].map(
          (q) => -q,
        ),
        bx = H(-0.05, 0.3, d * 0.3),
        sg = fr[0] * HF[0] + fr[1] * HF[1] + fr[2] * HF[2] < 0 ? -1 : 1;
      surface(9, 18, (u: number, w: number) => {
        const q = w * TAU,
          co = Math.cos(q),
          si = Math.sin(q),
          W = 0.225 * Math.max(0, 1 - u ** 1.35) ** 0.8 + 0.004,
          th = si > 0 ? 0.016 : 0.075 * (1 - u * 0.7),
          n = normalize(
            [0, 1, 2].map((i) => wd[i] * co * 0.6 + fr[i] * sg * si * (si > 0 ? 0.8 : 1.4) + ax[i] * u * 0.5),
          );
        vert(
          critters,
          ...[0, 1, 2].map((i) => bx[i] + (ax[i] * u * 0.5 + wd[i] * co * W + fr[i] * sg * si * th * (W / 0.225)) * Z),
          ...n,
          u,
          co,
          d > 0 ? si + 11 : si - 0,
          2,
          10,
          v,
          al,
          1,
        );
      });
    }
    /* Legs, paws and tail */
    const tag = (s: number, part: number, f?: number) => {
        for (let i = s; i < critters.n; i++) {
          const o = i * STRIDE;
          if (f != null) critters.d[o + 6] = f;
          critters.d[o + 8] = 0;
          critters.d[o + 9] = part;
          critters.d[o + 10] = 10;
          critters.d[o + 11] = v;
          critters.d[o + 12] = al;
          critters.d[o + 13] = 1;
        }
      },
      lb = (P: Vec[], R_: number[], part: number) => {
        const s = critters.n;
        limb(
          P,
          R_.map((x: number) => x * Z),
        );
        tag(s, part);
      },
      mit = (o: Vec, a: number, b: number, d: number, part = 3) => {
        const s = critters.n;
        blob(o, F, U, S_, a * Z, b * Z, d * Z, 10, v, 0, 8, 12);
        tag(s, part, 1);
      };
    /* Front legs: two bones of fixed length that bend at the elbow */
    const LL = mix(0.515, 0.625, k),
      ik = (A: Vec, B: Vec, pole: Vec) => {
        const D = B.map((q: number, i: number) => q - A[i]),
          d = Math.hypot(...D),
          u = D.map((q: number) => q / d),
          dd = Math.min(d, LL * 1.995),
          h = Math.sqrt(Math.max(0, LL * LL - (dd * dd) / 4)),
          pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2],
          q = normalize(pole.map((x: number, i: number) => x - u[i] * pd));
        return A.map((x: number, i: number) => x + D[i] * 0.5 + q[i] * h);
      };
    const leg = (A: Vec, B: Vec, pole: Vec, deck: boolean) => {
      const E_ = ik(A, B, pole);
      if (deck) E_[1] = Math.max(E_[1], 0.12);
      lb(
        [G(...A), G(...E_), G(...E_.map((q: number, i: number) => mix(q, B[i], 0.72))), G(...B)],
        [0.17, 0.128, 0.1, 0.092],
        3,
      );
    };
    const s1 = pl(0.42, 0.32, 0.25),
      f1 = [1.34, 0.075, 0.23];
    leg(s1, f1, [-0.3, mix(-0.2, 0.35, k), mix(0.4, 1, k)], true);
    mit(G(...f1), 0.135, 0.08, 0.108);
    const s2 = pl(mix(0.42, 0.46, c.ka), mix(0.32, 0.2, c.ka), -0.25),
      ka = c.ka,
      ia = 1 - ka,
      B0 = [1.34, 0.075, -0.2],
      B1 = [2.25, 0.25, -0.8],
      B2 = [1.86, -1.17 + c.up, -0.74],
      f2 = [0, 1, 2].map((i) => ia * ia * B0[i] + 2 * ka * ia * B1[i] + ka * ka * B2[i]);
    leg(s2, f2, [mix(-0.3, -0.5, ka), mix(-0.2, 0.3, k), -0.8], ka < 0.05);
    mit(G(...f2), mix(0.135, 0.105, ka), mix(0.08, 0.125, ka), 0.105);
    /* Hind legs brace and step along with the body */
    for (const d of [1, -1]) {
      const pr = smoothstep(0, 1, clamp(sh * 1.35 - (d > 0 ? 0 : 0.35), 0, 1)),
        ft = [mix(-0.42, 0.74, pr), 0.075 + 0.14 * Math.sin(pr * Math.PI), d * 0.34],
        hp = pl(-0.72, 0.34, d * 0.3),
        kn = [mix(hp[0] + 0.34, Math.max(hp[0], ft[0]) + 0.3, k), mix(0.2, 0.42, k), d * mix(0.36, 0.42, k)];
      lb(
        [G(...hp), G(...kn), G(mix(ft[0], hp[0], 0.35) - 0.1 * k, ft[1] + 0.14 * k + 0.02, ft[2]), G(...ft)],
        [0.26, 0.19, 0.105, 0.09],
        3,
      );
      mit(G(ft[0] + 0.07, ft[1] - 0.005, ft[2]), 0.15, 0.075, 0.098);
    }
    /* Tail: from resting on the planks to raised for balance */
    const w1 = Math.sin(c.sw),
      w2 = Math.sin(c.sw - 0.9),
      w3 = Math.sin(c.sw - 1.7),
      tr = smoothstep(0.1, 0.9, k),
      tl = (a: Vec, b: Vec) => {
        const q = at(...a),
          w = at(...b);
        return q.map((x, i) => mix(x, w[i], tr));
      };
    lb(
      [
        at(-1.28, 0.26, -0.06 * (1 - tr)),
        tl([-1.62, 0.12, -0.42], [-1.66, 0.52, -0.05]),
        tl([-1.36, 0.1, -0.92 + 0.04 * w1], [-1.92, 1.0, 0.08 * w1]),
        tl([-0.78 + 0.08 * w2, 0.105 + 0.07 * Math.max(0, w2), -1.1], [-2.02, 1.48, 0.26 * w2]),
        tl([-0.24 + 0.18 * w3, 0.13 + 0.26 * Math.max(0, w3), -1.02 - 0.05 * w3], [-1.82, 1.86, 0.5 * w3]),
      ],
      [0.135, 0.12, 0.112, 0.104, 0.062],
      4,
    );
    for (const d of [1, -1])
      for (let i = 0; i < 3; i++) {
        const y = -0.135 - 0.035 * i,
          bs = H(0.52, y, d * 0.17),
          e1 = H(0.48 - 0.07 * i, y + 0.07 - 0.085 * i, d * 0.98);
        surface(5, 1, (u: number, w: number) => {
          vert(
            critters,
            ...[0, 1, 2].map(
              (j) =>
                mix(bs[j], e1[j], u) +
                HU[j] * Z * (-0.06 * Math.sin(u * Math.PI) * (i - 1) + (w - 0.5) * 0.02 * (1 - u * 0.7)),
            ),
            ...HF,
            u,
            w,
            0,
            5,
            10,
            v,
            al,
            1,
          );
        });
      }
  });
}
