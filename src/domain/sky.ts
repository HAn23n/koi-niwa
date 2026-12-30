/** Time of day, sunlight, mist and lightning. */
import { type Theme, type TimeOfDay, settings } from '@/domain/settings';
import { world } from '@/domain/world';
import { emit } from '@/domain/events';
import { place } from '@/domain/place';
import { clamp, normalize, rand } from '@/shared/math';

/* Light by time of day: direction, sun, ambient, sky on the water, mist, lamp strength, how much of a night it is */
export interface Light {
  L: number[];
  sun: number[];
  amb: number[];
  sky: number[];
  mist: number[];
  lamp: number;
  night: number;
}
const PHASES: Record<TimeOfDay, Light> = {
  dawn: {
    L: [0.8, 0.66, -0.55],
    sun: [1.12, 0.84, 0.62],
    amb: [0.8, 0.83, 0.95],
    sky: [0.86, 0.7, 0.68],
    mist: [1.03, 0.96, 0.93],
    lamp: 0.2,
    night: 0,
  },
  day: {
    L: [-0.42, 1, -0.38],
    sun: [1, 1, 1],
    amb: [1, 1, 1],
    sky: [0.6, 0.7, 0.86],
    mist: [1, 1, 1],
    lamp: 0,
    night: 0,
  },
  dusk: {
    L: [-0.95, 0.66, -0.55],
    sun: [1.5, 0.74, 0.3],
    amb: [0.66, 0.54, 0.62],
    sky: [1.05, 0.5, 0.3],
    mist: [1.02, 0.78, 0.68],
    lamp: 0.75,
    night: 0.12,
  },
  night: {
    L: [0.5, 1, -0.45],
    sun: [0.15, 0.22, 0.38],
    amb: [0.115, 0.165, 0.3],
    sky: [0.04, 0.07, 0.15],
    mist: [0.26, 0.34, 0.5],
    lamp: 1,
    night: 1,
  },
};

export const clock = (): TimeOfDay => {
  const d = new Date(),
    h = d.getHours() + d.getMinutes() / 60;
  return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 16.5 ? 'day' : h >= 16.5 && h < 18.75 ? 'dusk' : 'night';
};

type Tint = Record<'sun' | 'amb' | 'sky' | 'mist', number[]>;
/** How each season colours the light. Heavy snow (`sun` below 1) hides the sun. */
const seasonTint = (hv: number): Partial<Record<Theme, Tint>> => ({
  sakura: { sun: [1, 1, 1], amb: [1.07, 0.99, 1.03], sky: [1.1, 0.93, 1.0], mist: [1.05, 0.97, 1] },
  autumn: { sun: [1.12, 0.97, 0.78], amb: [1.05, 0.98, 0.9], sky: [1.05, 0.95, 0.86], mist: [1.04, 0.97, 0.9] },
  winter: {
    sun: [0.95 * hv, 1 * hv, 1.08 * hv],
    amb: [1.42, 1.5, 1.62],
    sky: [1.1, 1.08, 1.02],
    mist: [1, 1.03, 1.08],
  },
});

function stepEnv(dt: number) {
  sky.clockCheck -= dt;
  if (sky.clockCheck < 0) {
    sky.clockCheck = 20;
    if (settings.time === 'auto') sky.phase = clock();
  }
  const g = PHASES[sky.phase],
    k = 1 - Math.exp(-dt * 1.5);
  if (sky.litPhase !== sky.phase) {
    sky.sunFade = Math.max(0, sky.sunFade - dt * 1.6);
    if (sky.sunFade <= 0) {
      sky.litPhase = sky.phase;
      light.L = normalize(g.L);
      emit('sunMoved');
    }
  } else sky.sunFade = Math.min(1, sky.sunFade + dt * 0.9);
  const hv = settings.theme === 'winter' && settings.weather === 'rain' ? 0.22 : 1,
    sq = seasonTint(hv)[settings.theme];

  for (const n of ['sun', 'amb', 'sky', 'mist'] as const)
    for (let i = 0; i < 3; i++) light[n][i] += (g[n][i] * (sq ? sq[n][i] : 1) - light[n][i]) * k;
  light.night += (g.night - light.night) * k;
  // The plot's lanterns are things the player placed: they light whatever is switched off.
  const lit = place.kind === 'mine' || settings.lamps || settings.floatLamps;
  light.lampK += ((lit ? Math.max(g.lamp, world.wet * 0.25) : 0) - light.lampK) * k;
}

export function stepSky(dt: number) {
  stepEnv(dt);
  world.mist += clamp((world.misty ? settings.mistAmt : 0) - world.mist, -dt * 0.4, dt * 0.4);
  if (world.raining && world.wet > 0.8 && settings.bolt) {
    world.nextBolt -= dt;
    if (world.nextBolt < 0) {
      world.nextBolt = rand(16, 42);
      const k = rand(0.45, 0.9);
      if (!world.reducedMotion)
        world.pulses =
          Math.random() < 0.5
            ? [{ d: 0, a: k }]
            : [
                { d: 0, a: k * 0.55 },
                { d: 0.42, a: k },
              ];
      emit('thunder', k, rand(1.3, 4.2));
    }
  } else world.nextBolt = Math.max(world.nextBolt, rand(5, 9));
  let tgt = 0;
  for (const p of world.pulses) {
    p.d -= dt;
    if (p.d <= 0) tgt = Math.max(tgt, p.a * Math.exp(p.d * 5.5) * Math.min(1, -p.d * 18 + 0.2));
  }
  world.flash = tgt;
  world.pulses = world.pulses.filter((p) => p.d > -1.2);
}

export const sky: { phase: TimeOfDay; litPhase: TimeOfDay; sunFade: number; clockCheck: number } = {
  phase: 'day',
  litPhase: 'day',
  sunFade: 1,
  clockCheck: 0,
};
/** The light the scene is drawn with. It eases towards the current phase. */
export const light = { ...structuredClone(PHASES.day), lampK: 0 };

/** Jumps straight to the light of the chosen time, without the usual fade. */
export function resetSky() {
  sky.phase = sky.litPhase = settings.time === 'auto' ? clock() : settings.time;
  sky.sunFade = 1;
  Object.assign(light, structuredClone(PHASES[sky.phase]), { lampK: 0 });
  light.L = normalize(light.L);
  world.nextBolt = rand(7, 14);
}
