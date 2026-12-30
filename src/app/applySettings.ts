/** Carries a change of settings into the simulation and the engine. */
import { setView } from '@/domain/camera';
import { setFish, syncFry } from '@/domain/fish';
import { changeSeasonLeaves } from '@/domain/leaves';
import { place } from '@/domain/place';
import { pickGraphics, quality } from '@/domain/quality';
import { type Settings, settings } from '@/domain/settings';
import { clock, sky } from '@/domain/sky';
import { world } from '@/domain/world';
import { shadow } from '@/engine/shadow';
import { resize } from '@/engine/viewport';
import { app } from './state';

let previous: Settings | null = null;

/** Settings that move something standing in the light, so the shadow map must be drawn again. */
const CASTS_SHADOW = [
  'theme',
  'bloom',
  'wagasa',
  'toro',
  'shishi',
  'turtle',
  'glowShroom',
  'torii',
  'snowman',
  'waterfall',
] as const;

const GRAPHICS = ['quality', 'gScale', 'gMsaa', 'gLeaves', 'gSoft', 'gSway', 'gFur', 'adapt'] as const;

/** What has a fixed spot in the classic garden, and so none in the player's own. */
const CLASSIC_ONLY = [
  'turtle',
  'bird',
  'birdPair',
  'cat',
  'ducks',
  'rabbit',
  'squirrel',
  'owl',
  'torii',
  'snowman',
  'waterfall',
  'toro',
  'shishi',
  'glowShroom',
  'lotus',
  'lamps',
  'floatLamps',
  'wagasa',
  'frog',
] as const;

/** Never saved: see saveNow. */
function leaveOutClassic() {
  for (const key of CLASSIC_ONLY) settings[key] = false;
  Object.assign(settings, { flies: 0, butts: 0, fireflies: 0, leaves: 0, view: 'pond' });
  app.set({ settings: { ...settings } });
}

/** Tells the interface whether lanterns would glow now. */
export const publishDark = () => app.set({ dark: sky.phase === 'night' || sky.phase === 'dusk' });

export function applySettings() {
  if (place.kind === 'mine') leaveOutClassic();
  const old = previous;
  previous = { ...settings };
  world.raining = settings.weather === 'rain' && settings.theme !== 'winter';
  world.misty = settings.weather === 'mist';
  sky.phase = settings.time === 'auto' ? clock() : settings.time;
  publishDark();
  setFish(settings.fishN);
  if (old && CASTS_SHADOW.some((key) => old[key] !== settings[key])) shadow.dirty = true;
  if (old && old.theme !== settings.theme) changeSeasonLeaves();
  if (old && GRAPHICS.some((key) => old[key] !== settings[key])) {
    quality.scale = 1;
    pickGraphics(devicePixelRatio);
    resize();
  }
  syncFry();
  if (!old) setView(settings.view, true);
  else if (old.view !== settings.view) setView(settings.view);
}

/** Forgets the last applied settings, so the next call sets everything up from scratch. */
export const resetApplied = () => {
  previous = null;
};
