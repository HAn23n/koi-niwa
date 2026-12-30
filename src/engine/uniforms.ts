/** Uniforms every program shares: camera, light, weather and season. */
import { CAT_POS, CAT_SIZE, CAT_YAW, cat } from '@/domain/animals/cat';
import { breathU } from '@/domain/breath';
import { cam, viewport } from '@/domain/camera';
import { drift } from '@/domain/leaves';
import { moonPhase } from '@/domain/moon';
import { place } from '@/domain/place';
import { graphics } from '@/domain/quality';
import { hasPetals, settings } from '@/domain/settings';
import { light, sky } from '@/domain/sky';
import { world } from '@/domain/world';
import { type Program, gl } from '@/engine/gpu';
import { bindFrame, water } from '@/engine/water';
import { padUniforms } from '@/domain/pond';
import { FOCAL } from '@/shared/projection';

/**
 * The moment being drawn. Usually now, but the garden layer is drawn over several frames and must hold its leaves
 * still meanwhile.
 */
const moment = { time: 0, gust: 0 };
export function drawAt(time = world.time, gust = drift.gust) {
  moment.time = time;
  moment.gust = gust;
}

export const lampUniforms = new Float32Array(32);

export const COATS = { orange: 0, black: 1, calico: 2, grey: 3, white: 4, siam: 5, tux: 6, spot: 7 };

const FACES = { sharp: 0, sleepy: 1, round: 2 };

export const EYES = { auto: 0, gold: 1, green: 2, blue: 3, copper: 4 };

export function bindProgram(p: Program) {
  gl.useProgram(p.p);
  if (p.u.uCP) gl.uniform3f(p.u.uCP, cam.p[0], cam.p[1], cam.p[2]);
  if (p.u.uCV) gl.uniform4f(p.u.uCV, Math.sin(cam.a), Math.cos(cam.a), FOCAL, 0);
  gl.uniform2f(p.u.uYaw, Math.cos(cam.yaw), Math.sin(cam.yaw));
  // Nothing is moved, except what drawPlaced puts somewhere.
  if (p.u.uAt) gl.uniform3f(p.u.uAt, 0, 0, 0);
  if (p.u.uTurn) gl.uniform2f(p.u.uTurn, 1, 0);
  gl.uniform2f(p.u.uDepth, place.depth[0], place.depth[1]);
  bindFrame(p);
  const UW_ = cam.mode === 'under';
  if (p.u.uFace) gl.uniform2f(p.u.uFace, FACES[settings.face], EYES[settings.eyec]);
  if (p.u.uCat) {
    const q = 0.95 * cat.kb * CAT_SIZE;
    gl.uniform4f(
      p.u.uCat,
      CAT_POS[0] + Math.cos(CAT_YAW) * q,
      CAT_YAW,
      CAT_POS[2] + Math.sin(CAT_YAW) * q,
      cat.a * (1 - 0.25 * cat.kb),
    );
  }
  if (p.u.uWaveMix) gl.uniform1f(p.u.uWaveMix, water.mix);
  if (p.u.uPad) gl.uniform4fv(p.u.uPad, padUniforms());
  if (p.u.uUnder) gl.uniform1f(p.u.uUnder, UW_ ? 1 : 0);
  if (p.u.uBr) gl.uniform4fv(p.u.uBr, breathU());
  gl.uniform4fv(p.u.uRect, viewport.rect);
  if (p.u.uT) gl.uniform1f(p.u.uT, moment.time);
  if (p.u.uWet) gl.uniform1f(p.u.uWet, world.wet);
  if (p.u.uMist) gl.uniform1f(p.u.uMist, UW_ ? 0 : world.mist);
  if (p.u.uSun) gl.uniform1f(p.u.uSun, 1 - 0.42 * world.mist);
  if (p.u.uFlash) gl.uniform1f(p.u.uFlash, world.flash);
  const v = (n: string, a: readonly number[]) => p.u[n] && gl.uniform3f(p.u[n], a[0], a[1], a[2]);
  v('uL', light.L);
  v(
    'uSunC',
    light.sun.map((q) => q * sky.sunFade),
  );
  v('uAmbC', light.amb);
  v('uSkyC', light.sky);
  v('uMistC', light.mist);
  if (p.u.uLamp) gl.uniform4fv(p.u.uLamp, lampUniforms);
  const f = (n: string, a: number) => p.u[n] && gl.uniform1f(p.u[n], a);
  f('uLampK', light.lampK);
  f('uNight', light.night);
  if (p.u.uMoon) gl.uniform1f(p.u.uMoon, settings.realMoon ? moonPhase(new Date()) : 0.5);
  f('uWind', settings.wind * (1 + moment.gust * 1.3));
  f('uRain', settings.rainAmt);
  f('uExp', settings.bright);
  f('uLow', graphics.soft ? 0 : 1);
  f('uMoss', settings.moss);
  f('uDuck', settings.theme === 'winter' ? 0 : settings.duck);
  f('uRaft', hasPetals() ? settings.carpet * drift.raft : 0);
  p.u.uDrift && gl.uniform2f(p.u.uDrift, drift.x, drift.z);
  const sk = settings.theme === 'sakura';
  f('uSakT', sk ? 1 : 0);
  f('uSak', hasPetals() ? settings.carpet : 0);
  f('uFall', settings.theme === 'autumn' ? 1 : 0);
  f('uSnow', settings.theme === 'winter' ? 1 : 0);
  v('uPetA', sk ? [0.9, 0.5, 0.6] : [0.62, 0.055, 0.02]);
  v('uPetB', sk ? [0.97, 0.82, 0.85] : [0.88, 0.36, 0.05]);
}
