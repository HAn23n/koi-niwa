/** Keeps the scene in step with the weather outside while the player has that switched on. */
import { sceneWeather } from '@/domain/liveWeather';
import { settings } from '@/domain/settings';
import { FRESH_MS, getWeather } from '@/services/weather';
import { saveSoon } from '@/services/storage';
import { applySettings } from './applySettings';
import { session } from './session';
import { app } from './state';

const RETRY_MS = 60_000;

/** Returns a function that checks the settings again, for use after they change. */
export function runLiveWeather(signal: AbortSignal) {
  let timer = 0,
    request: AbortController | null = null;
  const stop = () => {
    clearTimeout(timer);
    request?.abort();
  };

  async function refresh() {
    stop();
    if (!settings.live || signal.aborted) return;
    const mine = (request = new AbortController()),
      { city } = settings;
    if (app.get().live.state !== 'ok') app.set({ live: { state: 'loading' } });
    let wait = FRESH_MS;
    try {
      const report = await getWeather(city, mine.signal);
      if (mine.signal.aborted) return;
      Object.assign(settings, sceneWeather(report));
      app.set({ settings: { ...settings }, live: { state: 'ok', wind: Math.round(report.wind), at: report.at } });
      applySettings();
      session.audio?.sync();
      saveSoon();
    } catch {
      if (mine.signal.aborted) return;
      app.set({ live: { state: 'failed' } });
      wait = RETRY_MS;
    }
    timer = window.setTimeout(refresh, wait);
  }

  signal.addEventListener('abort', stop, { once: true });
  void refresh();
  return () => void refresh();
}
