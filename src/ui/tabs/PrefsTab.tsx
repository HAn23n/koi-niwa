import { useRef, useState } from 'react';
import { downloadSave, resetSettings, uploadSave } from '@/app/actions';
import { place } from '@/domain/place';
import { canSave } from '@/services/storage';
import { WALLPAPERS, type WallpaperId } from '@/services/wallpaper';
import { Chip, Group, Label, Note, Range, Switch, Tiles } from '../components/controls';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

export function PrefsTab({ onWallpaper }: { onWallpaper(id: WallpaperId): void }) {
  const { prefs: t } = useMessages();
  return (
    <>
      <Tiles
        setting="lang"
        title={t.language}
        options={[
          { value: 'th', label: 'ไทย' },
          { value: 'en', label: 'English' },
        ]}
      />
      <Group>
        <Label title={t.wallpaper} />
        <div className="tiles two">
          {(Object.keys(WALLPAPERS) as WallpaperId[]).map((id) => (
            <button key={id} type="button" className="tile" onClick={() => onWallpaper(id)}>
              <span>{t.sizes[id]}</span>
              <small>{WALLPAPERS[id].join(' × ')}</small>
            </button>
          ))}
        </div>
      </Group>
      <Range setting="bright" title={t.brightness} min={0.6} max={1.6} step={0.05} />
      <GraphicsGroup />
      <DataGroup />
      <Group>
        <Chip onClick={resetSettings}>{t.reset}</Chip>
        <Note>{t.resetNote}</Note>
      </Group>
    </>
  );
}

function GraphicsGroup() {
  const { prefs: t, off } = useMessages(),
    custom = useApp((s) => s.settings.quality === 'custom'),
    card = useApp((s) => s.card);
  return (
    <>
      <Tiles
        setting="quality"
        title={t.quality}
        options={(['auto', 'eco', 'sharp', 'custom'] as const).map((value) => ({ value, label: t.qualities[value] }))}
      />
      {card?.integrated && navigator.userAgent.includes('Windows') && <Note>{t.integrated(card.name)}</Note>}
      {custom ? (
        <div className="fine">
          <Range setting="gScale" title={t.scale} min={0.5} max={1.5} step={0.05} />
          <Note>{t.scaleNote}</Note>
          <Tiles
            setting="gMsaa"
            title={t.msaa}
            options={(['0', '2', '4', '8'] as const).map((value) => ({
              value,
              label: value === '0' ? off : `${value}×`,
            }))}
          />
          <Tiles
            setting="gSway"
            title={t.sway}
            options={(['saver', 'smooth', 'full'] as const).map((value) => ({ value, label: t.sways[value] }))}
          />
          <Note>{t.swayNote}</Note>
          <Range setting="gLeaves" title={t.leaves} min={0.3} max={1} step={0.05} />
          <Range setting="gFur" title={t.fur} min={0} max={24} step={2} format={(n) => (n ? t.furLayers(n) : off)} />
          <Group>
            <Switch setting="gSoft" title={t.soft} />
          </Group>
        </div>
      ) : (
        <Note>{t.qualityNote}</Note>
      )}
      <Tiles
        setting="fps"
        title={t.fps}
        options={(['30', 'auto', 'max'] as const).map((value) => ({
          value,
          label: value === '30' ? value : t.fpsChoices[value],
        }))}
      />
      <Note>{t.fpsNote}</Note>
      <Group>
        <Switch setting="adapt" title={t.adapt} />
        <Switch setting="stats" title={t.stats} />
      </Group>
    </>
  );
}

function DataGroup() {
  const { prefs: t } = useMessages(),
    picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null),
    [message, setMessage] = useState(''),
    [storable] = useState(canSave),
    // The player's own garden has no record of its own yet.
    locked = place.kind === 'mine';
  const load = async () => {
    if (!file) return;
    setFile(null);
    try {
      await uploadSave(file);
      setMessage(t.importDone);
    } catch {
      setMessage(t.importFailed);
    }
  };
  return (
    <Group>
      <Label title={t.data} />
      {!storable && <p className="note warn">{t.cannotSave}</p>}
      <div className="chips">
        <Chip disabled={locked} onClick={downloadSave}>
          {t.export}
        </Chip>
        <Chip disabled={locked} onClick={() => picker.current?.click()}>
          {t.import}
        </Chip>
      </div>
      <input
        ref={picker}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          setMessage('');
          setFile(e.target.files?.[0] ?? null);
          e.target.value = '';
        }}
      />
      {file && (
        <div className="ask" role="alert">
          <p>{t.importAsk}</p>
          <div className="chips">
            <Chip onClick={load}>{t.importYes}</Chip>
            <Chip onClick={() => setFile(null)}>{t.importNo}</Chip>
          </div>
        </div>
      )}
      <p className="note" role="status">
        {message || t.dataNote}
      </p>
    </Group>
  );
}
