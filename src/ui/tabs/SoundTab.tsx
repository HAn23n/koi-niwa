import { type CSSProperties, useRef } from 'react';
import { pickTrack, playFiles, skipFile, toggleSound } from '@/app/actions';
import { currentTrack, TRACKS } from '@/domain/tracks';
import { Chip, Group, Note, Range } from '../components/controls';
import { Icon } from '../components/Icon';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

const SEASON_LABEL = '#efe6d0';
const labelColor = (color: string) => ({ '--lc': color }) as CSSProperties;

/** A turntable with a shelf of records under it. */
export function SoundTab() {
  const { sound: t } = useMessages(),
    playing = useApp((s) => s.playing),
    song = useApp((s) => s.localSong),
    picker = useRef<HTMLInputElement>(null),
    settings = useApp((s) => s.settings);
  const id = currentTrack(settings),
    index = TRACKS.findIndex((track) => track.id === id),
    [title, about] = t.tracks[id];
  const step = (by: number) =>
    song ? skipFile(by) : pickTrack(TRACKS[(index + by + TRACKS.length) % TRACKS.length].id);
  return (
    <>
      <Group>
        <div className={playing ? 'tt on' : 'tt'}>
          {/* A new key replays the animation of a record being laid down. */}
          <button type="button" key={id} className="plate swap" tabIndex={-1} aria-hidden="true" onClick={toggleSound}>
            <span className="disc" style={labelColor(TRACKS[index].color)}>
              <i />
            </span>
            <span className="sheen" />
          </button>
          <Tonearm />
        </div>
        <div className="nowrow">
          <div className="now" aria-live="polite">
            <b>{song ? song.name : title}</b>
            <span>{song ? t.fileOf(song.index + 1, song.count) : about}</span>
          </div>
          <div className="ctl">
            <button type="button" aria-label={t.previous} onClick={() => step(-1)}>
              <Icon name="previous" />
            </button>
            <button type="button" className="play" aria-label={playing ? t.stop : t.play} onClick={toggleSound}>
              <Icon name={playing ? 'pause' : 'play'} />
            </button>
            <button type="button" aria-label={t.next} onClick={() => step(1)}>
              <Icon name="next" />
            </button>
          </div>
        </div>
        <div className="shelf" role="group" aria-label={t.shelf}>
          {[{ id: 'auto' as const, color: SEASON_LABEL }, ...TRACKS].map((record) => (
            <button
              key={record.id}
              type="button"
              className="rec"
              aria-pressed={!song && settings.track === record.id}
              onClick={() => pickTrack(record.id)}
            >
              <i style={labelColor(record.color)} />
              <span>{record.id === 'auto' ? t.bySeason : t.tracks[record.id][0]}</span>
            </button>
          ))}
        </div>
      </Group>
      <Group>
        <Chip onClick={() => picker.current?.click()}>{t.ownMusic}</Chip>
        <input
          ref={picker}
          type="file"
          accept="audio/*"
          multiple
          hidden
          onChange={(e) => {
            playFiles([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
        <Note>{t.ownMusicNote}</Note>
      </Group>
      <Range setting="volM" title={t.music} min={0} max={1} step={0.05} />
      <Range setting="volN" title={t.nature} min={0} max={1} step={0.05} />
      <Note>{t.natureNote}</Note>
    </>
  );
}

const Tonearm = () => (
  <div className="arm">
    <svg viewBox="0 0 90 150" aria-hidden="true">
      <circle cx="66" cy="22" r="15" fill="#6d6558" />
      <circle cx="66" cy="22" r="8" fill="#cfc7b4" />
      <path
        d="M66 22 62 96 40 128"
        fill="none"
        stroke="#e4dcc8"
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="m45 119-13 17 8 6 12-17Z" fill="#e4dcc8" />
    </svg>
  </div>
);
