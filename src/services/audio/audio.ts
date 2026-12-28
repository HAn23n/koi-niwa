/**
 * Owns the audio context: starting, stopping and pausing it, and turning events from the pond into sound.
 * Nothing is created until the player asks for sound, because browsers require a tap first.
 */
import { currentTrack } from '@/domain/tracks';
import { settings } from '@/domain/settings';
import { sky } from '@/domain/sky';
import { world } from '@/domain/world';
import { on } from '@/domain/events';
import { clamp } from '@/shared/math';
import { makeMusic } from './music';

const LOOKAHEAD = 2.2;
/** World x to stereo position. */
const pan = (x: number) => clamp(x / 2.4, -1, 1);

export interface Audio {
  readonly on: boolean;
  toggle(): void;
  /** Applies volume, rain and record choice from the settings. */
  sync(): void;
  /** Pauses while the page is hidden. */
  setHidden(hidden: boolean): void;
  /** Unlocks audio from a tap, so a bell can ring later. */
  prime(): void;
  bell(): void;
  /**
   * Silences the garden's own music while other music has its place. Nature goes on. When that music comes from
   * another app, an iPhone has to be told to let both sound at once.
   */
  useGuest(on: boolean, otherApp: boolean): void;
  dispose(): void;
}

export function createAudio(onChange: (playing: boolean) => void): Audio {
  let ctx: AudioContext | null = null;
  let music: ReturnType<typeof makeMusic> | null = null;
  let volume: GainNode | null = null;
  let playing = false,
    hidden = false,
    guest = false,
    disposed = false;
  let ticker = 0,
    sleeper = 0;

  const open = () => {
    if (ctx) return ctx;
    const Context = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context || disposed) return null;
    ctx = new Context();
    volume = ctx.createGain();
    volume.gain.value = 0;
    volume.connect(ctx.destination);
    music = makeMusic(ctx, volume);
    return ctx;
  };
  const tick = () => {
    if (!playing || !ctx || !music || ctx.state !== 'running') return;
    music.skipTo(ctx.currentTime);
    music.schedule(ctx.currentTime + LOOKAHEAD);
  };
  const sleepAfter = (ms: number) => {
    clearTimeout(sleeper);
    sleeper = window.setTimeout(() => {
      if (!playing) void ctx?.suspend();
    }, ms);
  };
  const resume = (then?: () => void) =>
    void ctx?.resume().then(
      () => {
        if (!disposed) then?.();
      },
      () => {},
    );

  const sync = () => {
    if (!music) return;
    music.rain(world.raining);
    music.fall(settings.waterfall);
    const curve = (v: number) => (v / 0.8) ** 1.6;
    const crickets = sky.phase === 'night' && settings.theme !== 'winter';
    music.vols(
      guest ? 0 : curve(settings.volM),
      1.7 * curve(settings.volN),
      settings.rainAmt,
      crickets,
      currentTrack(settings),
    );
  };

  const unsubscribe = [
    on('plop', (x, v) => {
      if (playing) music?.plop(pan(x), v);
    }),
    on('knock', (x) => {
      if (playing) music?.knock(pan(x));
    }),
    on('chime', (x) => {
      if (playing) music?.chime(pan(x));
    }),
    on('purr', (x) => {
      if (playing) music?.purr(pan(x));
    }),
    on('chirp', (x) => {
      if (playing) music?.chirp(pan(x));
    }),
    on('quack', (x) => {
      if (playing) music?.quack(pan(x));
    }),
    on('hoot', (x) => {
      if (playing) music?.hoot(pan(x));
    }),
    on('boom', (x) => {
      if (playing) music?.boom(pan(x));
    }),
    on('thunder', (power, delay) => {
      if (playing) music?.thunder(power, delay);
    }),
  ];

  const api: Audio = {
    get on() {
      return playing;
    },
    toggle() {
      const c = open();
      if (!c || !volume) return;
      playing = !playing;
      clearTimeout(sleeper);
      clearInterval(ticker);
      volume.gain.cancelScheduledValues(c.currentTime);
      if (playing) {
        resume(tick);
        sync();
        volume.gain.setTargetAtTime(1.45, c.currentTime, 0.5);
        ticker = window.setInterval(tick, 300);
      } else {
        volume.gain.setTargetAtTime(0, c.currentTime, 0.25);
        sleepAfter(1500);
      }
      onChange(playing);
    },
    sync,
    setHidden(value) {
      hidden = value;
      if (!ctx || !playing) return;
      if (hidden) void ctx.suspend();
      else resume(tick);
    },
    prime() {
      if (open() && !playing) resume(() => sleepAfter(800));
    },
    bell() {
      const c = open();
      if (!c) return;
      resume(() => {
        ringBell(c);
        sleepAfter(11500);
      });
    },
    useGuest(on, otherApp) {
      guest = on;
      const audioSession = (navigator as { audioSession?: { type: string } }).audioSession;
      if (audioSession) audioSession.type = otherApp ? 'ambient' : 'auto';
      sync();
    },
    dispose() {
      disposed = true;
      playing = false;
      clearInterval(ticker);
      clearTimeout(sleeper);
      unsubscribe.forEach((off) => off());
      void ctx?.close().catch(() => {});
      ctx = music = volume = null;
    },
  };
  return api;
}

/** Three slow temple-bell strokes. */
function ringBell(c: AudioContext) {
  const start = c.currentTime + 0.05;
  for (let stroke = 0; stroke < 3; stroke++) {
    for (const [ratio, level, length] of [
      [1, 0.2, 5],
      [2.01, 0.1, 3.6],
      [2.74, 0.07, 2.6],
      [5.1, 0.03, 1.2],
    ]) {
      const osc = c.createOscillator(),
        gain = c.createGain(),
        at = start + stroke * 2.6;
      osc.frequency.value = 392 * ratio;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(level * 0.8, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0002, at + length);
      osc.connect(gain).connect(c.destination);
      osc.start(at);
      osc.stop(at + length);
    }
  }
}
