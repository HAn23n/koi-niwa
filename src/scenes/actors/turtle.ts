/** Turtle geometry. */
import { frameOf, offset } from '@/domain/animals/frame';
import { turtle } from '@/domain/animals/turtle';
import { gl } from '@/engine/gpu';
import { drawMesh, mesh } from '@/engine/mesh';
import { type Part, blob, sculptInto } from '@/scenes/actors/sculpt';
import { mix, normalize } from '@/shared/math';

export const turtleMesh = mesh(2600);

const turtlePart: Part = { m: turtleMesh, i: null };

export function buildTurtle() {
  const t = turtle,
    Z = 0.072,
    F0 = frameOf(t.yaw, t.pit),
    [F, U, S_] = F0;
  sculptInto(turtlePart, () => {
    const e = t.e,
      p = t.p,
      sw = t.st === 'swim' ? 1 : t.st === 'bask' || t.st === 'hide' ? 0 : 0.6,
      ps = t.ph;
    blob(offset(p, F, U, S_, 0, 0.012, 0), F, U, S_, Z, Z * 0.56, Z * 0.8, 8, 0, 0, 12, 20);
    blob(offset(p, F, U, S_, 0, 0.006, 0), F, U, S_, Z * 1.06, Z * 0.15, Z * 0.88, 8, 0, 2, 8, 16);
    const hx = mix(0.7, 1.42, e),
      lk = t.look * (1 - sw),
      HF = normalize(F.map((v, i) => v * Math.cos(lk) + S_[i] * Math.sin(lk))),
      HS = [HF[1] * U[2] - HF[2] * U[1], HF[2] * U[0] - HF[0] * U[2], HF[0] * U[1] - HF[1] * U[0]].map((v) => -v),
      hp = offset(
        offset(p, F, U, S_, Z * 0.62, 0.01, 0),
        HF,
        U,
        HS,
        Z * (hx - 0.62),
        mix(0, 0.02, e) * (1 - sw * 0.7),
        0,
      );
    blob(
      offset(p, F, U, S_, Z * mix(0.6, 1.0, e), 0.01 + 0.008 * e, 0),
      HF,
      U,
      HS,
      Z * mix(0.2, 0.44, e),
      Z * 0.17,
      Z * 0.18,
      8,
      0,
      2,
    );
    blob(hp, HF, U, HS, Z * 0.3, Z * 0.22, Z * 0.24, 8, 0, 2, 9, 14);
    for (const d of [1, -1])
      blob(
        offset(hp, HF, U, HS, Z * 0.13, Z * 0.1, d * Z * 0.18),
        HF,
        U,
        HS,
        Z * 0.055,
        Z * 0.055,
        Z * 0.045,
        8,
        0,
        1,
        5,
        6,
      );
    for (const a of [1, -1])
      for (const d of [1, -1]) {
        const pd = Math.sin(ps + (a * d > 0 ? 0 : Math.PI)) * 0.55 * sw,
          r_ = mix(0.55, a > 0 ? 0.95 : 0.88, e),
          fx = a > 0 ? 0.62 : -0.66,
          an = (a > 0 ? 0.55 : -0.75) + pd * a,
          LF = normalize(S_.map((v, i) => v * d * Math.cos(an) + F[i] * Math.sin(an)));
        const LS = [U[1] * LF[2] - U[2] * LF[1], U[2] * LF[0] - U[0] * LF[2], U[0] * LF[1] - U[1] * LF[0]];
        blob(
          offset(p, F, U, S_, Z * fx, -0.004, d * Z * r_ * 0.9),
          LF,
          U,
          LS,
          Z * mix(0.16, a > 0 ? 0.4 : 0.33, e),
          Z * 0.09,
          Z * (a > 0 ? 0.19 : 0.17),
          8,
          0,
          2,
          7,
          10,
        );
      }
    blob(offset(p, F, U, S_, -Z * mix(0.8, 1.14, e), 0, 0), F, U, S_, Z * 0.18, Z * 0.05, Z * 0.05, 8, 0, 2, 5, 6);
  });
}

export function drawTurtle() {
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  drawMesh(turtleMesh);
  gl.disable(gl.BLEND);
}
