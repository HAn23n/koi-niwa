import { useEffect, useRef, useState } from 'react';
import { escape, toggleInterface, toggleSound } from '@/app/actions';
import { FEATURES } from '@/app/features';
import { startPond } from '@/app/pond';
import { place } from '@/domain/place';
import type { WallpaperId } from '@/services/wallpaper';
import { Corner } from './components/Corner';
import { Dock } from './components/Dock';
import { FocusTimer } from './components/FocusTimer';
import { LinkPlayer } from './components/LinkPlayer';
import { Breathing, StatusScreen, ToastMessage, Veil } from './components/Messages';
import { Panel } from './components/Panel';
import { PlotControls } from './components/PlotControls';
import { StatsLine } from './components/StatsLine';
import { Wallpaper } from './components/Wallpaper';
import { useMessages } from './i18n';
import { createOverlay } from './overlay';
import { useApp } from './useApp';

const PEEK_MS = 2500;

export function App() {
  const t = useMessages(),
    lang = useApp((s) => s.settings.lang),
    theme = useApp((s) => s.settings.theme);
  const ready = useApp((s) => s.status === 'ready' || s.status === 'recovering'),
    hidden = useApp((s) => s.hidden);
  const calm = useApp((s) => s.breath !== null),
    tab = useApp((s) => s.tab);
  const canvas = useRef<HTMLCanvasElement>(null),
    [wallpaper, setWallpaper] = useState<WallpaperId | null>(null);
  const peek = usePeek(hidden);

  useEffect(() => {
    const pond = startPond(canvas.current!, createOverlay);
    return () => pond.dispose();
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.appName;
  }, [lang, t]);
  useShortcuts();

  return (
    <div
      className="app"
      data-season={theme}
      data-hidden={hidden || undefined}
      data-peek={peek || undefined}
      data-calm={calm || undefined}
    >
      <canvas ref={canvas} aria-label={t.pond} />
      {ready && (
        <>
          <Corner />
          {place.kind === 'mine' && <PlotControls />}
          {tab && !hidden && !calm && <Panel tab={tab} onWallpaper={setWallpaper} />}
          <Dock />
          {FEATURES.focusTimer && <FocusTimer />}
          <Breathing />
          <ToastMessage />
          <StatsLine />
          <LinkPlayer />
        </>
      )}
      <Veil />
      <StatusScreen />
      {wallpaper && <Wallpaper id={wallpaper} onClose={() => setWallpaper(null)} />}
    </div>
  );
}

/** With the interface hidden, moving the pointer shows the eye button for a moment. */
function usePeek(hidden: boolean) {
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (!hidden) return;
    let timer = 0;
    const show = () => {
      setPeek(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setPeek(false), PEEK_MS);
    };
    show();
    addEventListener('pointermove', show);
    addEventListener('pointerdown', show);
    return () => {
      clearTimeout(timer);
      removeEventListener('pointermove', show);
      removeEventListener('pointerdown', show);
      setPeek(false);
    };
  }, [hidden]);
  return peek;
}

/** M, H and Escape. The Thai letters sit on the same keys. */
function useShortcuts() {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') escape();
      else if (e.target instanceof HTMLElement && e.target.matches('input:not([type=range]), select')) return;
      else if (/^[mMท]$/.test(e.key)) toggleSound();
      else if (/^[hH้]$/.test(e.key)) toggleInterface();
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, []);
}
