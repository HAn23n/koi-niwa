/** Everything the interface can ask for. Components call these and read the store; they touch nothing else. */
import { birdCall } from '@/domain/animals/bird';
import { releaseBoat } from '@/domain/boats';
import { breath, breathStart, breathStop } from '@/domain/breath';
import { cam, viewport } from '@/domain/camera';
import { launchFireworks } from '@/domain/fireworks';
import { refreshPet } from '@/domain/fish';
import { turnPlot, zoomPlot } from '@/domain/garden/orbit';
import { raftClear } from '@/domain/leaves';
import { parseMusicLink } from '@/domain/musicLink';
import { type Pet, pets } from '@/domain/pets';
import { type Place, place } from '@/domain/place';
import { DEFAULTS, type Settings, settings } from '@/domain/settings';
import { asCustom } from '@/domain/quality';
import type { TrackId } from '@/domain/tracks';
import { sendWish } from '@/domain/wishes';
import { gl } from '@/engine/gpu';
import { deliver } from '@/services/download';
import { exportSave, importSave, leavePage, saveSoon } from '@/services/storage';
import { applySettings } from './applySettings';
import { session } from './session';
import { leaveSpotify, makeRoom, playLink, toggleSpotify } from './spotify';
import { app, type TabId } from './state';

/** Fine-tuning starts from what is on screen, unless the player has tuned before. */
const TUNED = ['gScale', 'gMsaa', 'gLeaves', 'gSoft', 'gSway', 'gFur'] as const;
const untuned = () => TUNED.every((key) => settings[key] === DEFAULTS[key]);

export function changeSettings(patch: Partial<Settings>) {
  if (patch.quality === 'custom' && settings.quality !== 'custom' && untuned())
    patch = { ...asCustom(gl.drawingBufferWidth / viewport.w, devicePixelRatio), ...patch };
  if (patch.stats === false) app.set({ stats: null });
  // Choosing the weather by hand takes over from the live report.
  if (
    settings.live &&
    (patch.weather || patch.wind !== undefined || patch.rainAmt !== undefined) &&
    patch.live === undefined
  )
    patch = { ...patch, live: false };
  Object.assign(settings, patch);
  app.set({ settings: { ...settings } });
  applySettings();
  session.audio?.sync();
  if ('live' in patch || 'city' in patch) session.refreshWeather?.();
  saveSoon();
}

export const resetSettings = () =>
  changeSettings({ ...DEFAULTS, lang: settings.lang, sound: settings.sound, place: settings.place });

export function changePet(id: number, patch: Partial<Pick<Pet, 'name' | 'kind' | 'seed'>>) {
  Object.assign(pets[id], patch);
  refreshPet(id);
  app.set({ pets: pets.map((p) => ({ ...p })) });
  saveSoon();
}

export function openTab(tab: TabId) {
  const same = app.get().tab === tab;
  app.set({ tab: same ? null : tab });
}
export const closeTab = () => app.set({ tab: null });
export const bookRead = () => app.set({ bookNew: [] });

export function toggleSound() {
  const { playing, spotify } = app.get();
  // Silence means silence, wherever the music comes from.
  if (playing && spotify.tuned && spotify.now?.playing) toggleSpotify();
  session.audio?.toggle();
}
export function pickTrack(track: TrackId | 'auto') {
  closeLink();
  leaveSpotify();
  changeSettings({ track });
  if (!app.get().playing) toggleSound();
}

/**
 * Plays a Spotify link instead of the garden's music: in the listener's own Spotify when that is connected, otherwise
 * in a player on the page. False when the link cannot be read.
 */
export function openLink(text: string) {
  const link = parseMusicLink(text);
  if (!link) return false;
  changeSettings({ musicLink: text.trim() });
  if (app.get().spotify.connected) playLink(link);
  else {
    app.set({ link });
    makeRoom();
  }
  if (!app.get().playing) toggleSound();
  return true;
}
export function closeLink() {
  app.set({ link: null });
  makeRoom();
}

export const callBird = birdCall;
export const clearWater = raftClear;

export function releaseWish(text: string, color: number) {
  if (!app.get().dark) changeSettings({ time: 'night' });
  sendWish(text, color);
}

export const floatBoat = releaseBoat;

/** Fireworks belong to the night, like the wish lanterns. */
export function fireworks() {
  if (!app.get().dark) changeSettings({ time: 'night' });
  launchFireworks();
}

export function startBreathing() {
  closeTab();
  if (cam.target === 'under') changeSettings({ view: 'pond' });
  breathStart();
}
export const stopBreathing = () => breathStop();

export const toggleInterface = () => app.set({ hidden: !app.get().hidden });

/** Escape closes the innermost thing that is open. */
export function escape() {
  if (breath.on) breathStop();
  else closeTab();
}

export const downloadSave = () => deliver(exportSave(), `koi-niwa-${new Date().toISOString().slice(0, 10)}.json`);

export async function uploadSave(file: Blob) {
  reopen(await importSave(file));
}

/**
 * Loads the page anew with one of the gardens, and without a step back in the history to this page, which no longer
 * saves. The new page takes ?place= out of its address.
 */
const reopen = (kind: Place['kind']) => location.replace(`${location.pathname}?place=${kind}`);

/** Changes to the other garden. False when that could not be saved: then this one stays open. */
export function openPlace(kind: Place['kind']) {
  if (kind === place.kind) return true;
  const before = settings.place;
  // The plot is remembered once it has started: see rememberPlace.
  settings.place = 'classic';
  if (!leavePage()) {
    settings.place = before;
    return false;
  }
  reopen(kind);
  return true;
}

/** The way out of a plot that cannot run. It has nothing left to stay for, so it is left even if nothing can be saved. */
export function backToClassic() {
  if (!openPlace('classic')) reopen('classic');
}

/** Turns the player's own garden by an angle in radians, and brings it nearer or takes it further away. */
export const turnView = (by: number) => turnPlot(by);
export const zoomView = (factor: number) => zoomPlot(factor);
