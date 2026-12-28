import { useEffect, useRef, useState } from 'react';
import { viewport } from '@/domain/camera';
import { deliver } from '@/services/download';
import { capture, isPortrait, WALLPAPERS, type WallpaperId } from '@/services/wallpaper';
import { useMessages } from '../i18n';
import { Slider } from './controls';

type Shot = { state: 'working' } | { state: 'failed' } | { state: 'ready' | 'saved'; blob: Blob; url: string };

export function Wallpaper({ id, onClose }: { id: WallpaperId; onClose(): void }) {
  const { shot: t } = useMessages(),
    dialog = useRef<HTMLDialogElement>(null);
  const [pan, setPan] = useState(viewport.panX),
    [shot, setShot] = useState<Shot>({ state: 'working' });
  const [w, h] = WALLPAPERS[id];

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  // Waits for the slider to rest, because one picture takes a moment.
  useEffect(() => {
    let stale = false,
      url = '';
    const timer = setTimeout(async () => {
      setShot({ state: 'working' });
      try {
        const blob = await capture(id, pan);
        if (stale) return;
        url = URL.createObjectURL(blob);
        setShot({ state: 'ready', blob, url });
      } catch {
        if (!stale) setShot({ state: 'failed' });
      }
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, pan]);

  const picture = 'url' in shot ? shot : null;
  const save = async () => {
    if (picture && (await deliver(picture.blob, `koi-niwa-${id}.png`)) === 'saved')
      setShot({ ...picture, state: 'saved' });
  };
  const message = { working: t.working, failed: t.failed, ready: t.size(w, h), saved: t.saved }[shot.state];
  return (
    <dialog ref={dialog} className="shot" aria-label={t.title} onClose={onClose}>
      <div className="sbox">
        <div className="sframe">{picture && <img className="shot-img" src={picture.url} alt={t.alt} />}</div>
        <p className="shot-msg" role="status">
          {message}
        </p>
        {isPortrait(id) && (
          <div className="shot-pan">
            <span>{t.pan}</span>
            <Slider label={t.pan} value={pan} min={0} max={1} step={0.02} onChange={setPan} />
          </div>
        )}
        <div className="sbtn">
          <button type="button" className="shot-close" onClick={() => dialog.current?.close()}>
            {t.close}
          </button>
          <button type="button" className="go" disabled={!picture} onClick={save}>
            {t.save}
          </button>
        </div>
      </div>
    </dialog>
  );
}
