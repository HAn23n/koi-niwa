/** Keeps the radio in step with the listener's own Spotify while it is tuned to it. */
import type { MusicLink } from '@/domain/musicLink';
import { settings } from '@/domain/settings';
import * as spotify from '@/services/spotify';
import { saveNow, saveSoon } from '@/services/storage';
import { session } from './session';
import { app, type SpotifyState } from './state';

const PLAYING_MS = 5000,
  SILENT_MS = 10_000,
  /** Spotify needs a moment before it reports what a command did. */
  AFTER_COMMAND_MS = 700;

let timer = 0,
  /** Counts the commands, so that an answer from before the last one is ignored. */
  commands = 0,
  volumeTimer = 0,
  running = false;

const get = () => app.get().spotify;
const set = (patch: Partial<SpotifyState>) => app.set({ spotify: { ...get(), ...patch } });

/** So that the next visit starts with the same music. */
function remember(tuned: boolean) {
  settings.spotify = tuned;
  saveSoon();
}

/** The garden's own music is silent while other music has its place. */
export function makeRoom() {
  const { tuned } = get();
  session.audio?.useGuest(tuned || app.get().link !== null, tuned);
}

function lookIn(ms: number) {
  clearTimeout(timer);
  if (running && get().tuned) timer = window.setTimeout(look, ms);
}

/** Shows what went wrong and says how long to wait before asking again. */
function report(error: unknown) {
  // Anything else is an answer that made no sense, for example the sign-in page of a hotel's network.
  const { problem, waitMs } = error instanceof spotify.SpotifyError ? error : new spotify.SpotifyError('offline');
  if (problem === 'expired' || problem === 'notAllowed') {
    spotify.disconnect();
    remember(false);
    set({ connected: false, tuned: false, now: null, problem });
    makeRoom();
  } else if (problem !== 'refused') set({ problem });
  return Math.max(waitMs, SILENT_MS);
}

async function look() {
  if (document.hidden) return;
  const mine = commands;
  let wait: number;
  try {
    const now = await spotify.nowPlaying();
    if (mine !== commands || !running || !get().tuned) return;
    // "No device" stays until there is music: it says what to do.
    set({ now, problem: now || get().problem === 'offline' ? null : get().problem });
    wait = now?.playing ? Math.min(PLAYING_MS, Math.max(500, now.length - now.at + 400)) : SILENT_MS;
  } catch (error) {
    if (mine !== commands || !running) return;
    wait = report(error);
  }
  lookIn(wait);
}

/** Shows the expected result at once, then asks Spotify how it turned out. */
async function command(run: () => Promise<unknown>, expected: Partial<spotify.NowPlaying> = {}) {
  const mine = ++commands,
    { now } = get();
  clearTimeout(timer);
  set({ problem: null, ...(now ? { now: { ...now, ...expected } } : {}) });
  let wait = AFTER_COMMAND_MS;
  try {
    await run();
  } catch (error) {
    // Refused means that it is already so, for example paused when asked to pause. Looking again shows the truth.
    if (report(error) > SILENT_MS) wait = SILENT_MS;
  }
  if (mine === commands) lookIn(wait);
}

export function runSpotify(signal: AbortSignal) {
  running = true;
  const wake = () => {
    if (!document.hidden) lookIn(0);
  };
  document.addEventListener('visibilitychange', wake, { signal });
  signal.addEventListener('abort', () => {
    running = false;
    clearTimeout(timer);
  });
  const connected = spotify.isConnected();
  set({ available: spotify.canConnect, connected, tuned: connected && settings.spotify });
  makeRoom();
  spotify.finishSignIn().then(
    (done) => {
      if (done && running) tuneToSpotify();
    },
    (error) => {
      report(error);
      app.set({ tab: 'sound' });
    },
  );
  lookIn(0);
}

export function connectSpotify() {
  // Spotify leads back to the bare address, where the record says which garden to open. Another tab may have changed it.
  saveNow();
  void spotify.signIn();
}
export function disconnectSpotify() {
  // The pause still needs the key, and takes it before anything else happens.
  leaveSpotify();
  spotify.disconnect();
  set({ connected: false, now: null, problem: null });
}

export function tuneToSpotify() {
  app.set({ link: null });
  remember(true);
  set({ connected: true, tuned: true, problem: null });
  makeRoom();
  lookIn(0);
}
/** Back to the garden's music. Two at once would be a muddle, so Spotify pauses. */
export function leaveSpotify() {
  if (get().tuned && get().now?.playing) spotify.pause().catch(() => {});
  commands++;
  clearTimeout(timer);
  clearTimeout(volumeTimer);
  if (get().tuned) remember(false);
  set({ tuned: false, problem: null });
  makeRoom();
}

export const playLink = (link: MusicLink) => {
  tuneToSpotify();
  void command(() => spotify.play(link), { playing: true });
};
export const toggleSpotify = () => {
  const playing = !get().now?.playing;
  void command(playing ? () => spotify.play() : spotify.pause, { playing });
};
export const skipSpotify = (by: number) => void command(() => spotify.skip(by), { at: 0 });

export function setSpotifyVolume(volume: number) {
  const { now } = get();
  if (!now) return;
  // The knob follows the finger; Spotify hears of it when the finger rests.
  commands++;
  clearTimeout(timer);
  set({ now: { ...now, volume } });
  clearTimeout(volumeTimer);
  volumeTimer = window.setTimeout(() => void command(() => spotify.setVolume(volume), { volume }), 250);
}
