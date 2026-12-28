import { type CSSProperties, type FormEvent, useState } from 'react';
import { changeSettings, closeLink, closeTab, openLink, pickTrack, toggleSound } from '@/app/actions';
import {
  connectSpotify,
  disconnectSpotify,
  setSpotifyVolume,
  skipSpotify,
  toggleSpotify,
  tuneToSpotify,
} from '@/app/spotify';
import { currentTrack, TRACKS } from '@/domain/tracks';
import { Chip, Group, Label, Note } from '../components/controls';
import { Icon } from '../components/Icon';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';

/** Everything the needle can stop at. */
const STOPS = [{ id: 'auto' as const, color: '#f7ecd0' }, ...TRACKS];
const vars = (values: Record<string, string | number>) => values as CSSProperties;

export function SoundTab() {
  const { sound: t } = useMessages();
  return (
    <>
      <Radio />
      <Note>{t.natureNote}</Note>
      <MySpotify />
    </>
  );
}

/**
 * A wooden radio: the needle picks the music, one knob is for the music and one for the sounds of the garden. Tuned to
 * the listener's Spotify, its buttons work that instead.
 */
function Radio() {
  const { sound: t } = useMessages(),
    sounding = useApp((s) => s.playing),
    spotify = useApp((s) => s.spotify),
    link = useApp((s) => s.link),
    settings = useApp((s) => s.settings);
  const { tuned, now } = spotify,
    playing = tuned ? !!now?.playing : sounding;
  const [title, about] = tuned
      ? now
        ? [now.title, now.by]
        : [t.silent, t.silentNote]
      : link
        ? [t.fromLink, t.fromNote]
        : t.tracks[currentTrack(settings)],
    stop = STOPS.findIndex((s) => s.id === settings.track),
    name = (i: number) => (STOPS[i].id === 'auto' ? t.bySeason : t.tracks[STOPS[i].id][0]);
  // From what is heard, so that leaving "by season" never lands on the same music again.
  const step = (by: number) => {
    if (tuned) return skipSpotify(by);
    const heard = TRACKS.findIndex((s) => s.id === currentTrack(settings));
    pickTrack(TRACKS[(heard + by + TRACKS.length) % TRACKS.length].id);
  };
  return (
    <div className={playing ? 'radio on' : 'radio'}>
      <div className="grille" aria-hidden="true">
        <i />
        <Lattice />
      </div>
      <div className="dial">
        <div className="now" aria-live="polite">
          <b>{title}</b>
          <span>{about}</span>
        </div>
        <div className={link || tuned ? 'scale idle' : 'scale'} style={vars({ '--at': stop / (STOPS.length - 1) })}>
          <input
            type="range"
            min={0}
            max={STOPS.length - 1}
            step={1}
            value={stop}
            aria-label={t.tune}
            aria-valuetext={name(stop)}
            onChange={(e) => pickTrack(STOPS[Number(e.target.value)].id)}
          />
          <div className="stops" aria-hidden="true">
            {STOPS.map((s, i) => (
              <span key={s.id} className={i === stop ? 'here' : undefined} style={vars({ '--lc': s.color })}>
                {t.short[s.id]}
              </span>
            ))}
          </div>
          <i className="needle" />
        </div>
      </div>
      <div className="knobs">
        {tuned ? (
          <Knob title={t.music} value={now?.volume ?? null} onChange={setSpotifyVolume} />
        ) : (
          <Knob title={t.music} value={settings.volM} onChange={(volM) => changeSettings({ volM })} />
        )}
        <div className="ctl">
          <button type="button" aria-label={t.previous} onClick={() => step(-1)}>
            <Icon name="previous" />
          </button>
          <button
            type="button"
            className="play"
            aria-label={playing ? t.stop : t.play}
            onClick={tuned ? toggleSpotify : toggleSound}
          >
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button type="button" aria-label={t.next} onClick={() => step(1)}>
            <Icon name="next" />
          </button>
        </div>
        <Knob title={t.nature} value={settings.volN} onChange={(volN) => changeSettings({ volN })} />
      </div>
    </div>
  );
}

/** A brass knob. Underneath it is an ordinary slider, so it can be dragged sideways or moved with the arrow keys. */
interface KnobProps {
  title: string;
  /** Null when it can only be changed on the device that plays. */
  value: number | null;
  onChange(value: number): void;
}
function Knob({ title, value, onChange }: KnobProps) {
  const { off, sound: t } = useMessages(),
    text = value === null ? t.onDevice : value < 0.01 ? off : `${Math.round(value * 100)}%`;
  return (
    <div className={value === null ? 'knob fixed' : 'knob'} style={vars({ '--v': value ?? 0.5 })}>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value ?? 0.5}
        disabled={value === null}
        aria-label={title}
        aria-valuetext={text}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <i />
      <b>{title}</b>
      <small>{text}</small>
    </div>
  );
}

/** The hemp leaf pattern of Japanese lattice work: triangles, each split from its middle. */
const SIDE = 30,
  TALL = SIDE * 0.866,
  LEAF = (() => {
    const line = (...p: number[]) => `M${p.slice(0, 2).map(round)}L${p.slice(2).map(round)}`,
      out: string[] = [];
    for (let row = 0; row < 2; row++)
      for (let i = -1; i < 2; i++) {
        const shift = row ? SIDE / 2 : 0,
          x = i * SIDE + shift,
          y = row * TALL,
          up = [
            [x, y],
            [x + SIDE, y],
            [x + SIDE / 2, y + TALL],
          ],
          down = [
            [x + SIDE / 2, y + TALL],
            [x - SIDE / 2, y + TALL],
            [x, y],
          ];
        for (const corners of [up, down]) {
          const cx = (corners[0][0] + corners[1][0] + corners[2][0]) / 3,
            cy = (corners[0][1] + corners[1][1] + corners[2][1]) / 3;
          corners.forEach(([a, b], k) => {
            const [c, d] = corners[(k + 1) % 3];
            out.push(line(a, b, c, d), line(a, b, cx, cy));
          });
        }
      }
    return out.join('');
  })();
function round(n: number) {
  return Math.round(n * 100) / 100;
}
const Lattice = () => (
  <svg width="100%" height="100%">
    <pattern id="hemp" width={SIDE} height={TALL * 2} patternUnits="userSpaceOnUse">
      <path d={LEAF} stroke="#1c1008" strokeWidth="2.4" transform="translate(0 1.2)" />
      <path d={LEAF} stroke="#a87443" strokeWidth="1.7" />
      <path d={LEAF} stroke="#d9a870" strokeWidth="0.5" transform="translate(0 -0.5)" />
    </pattern>
    <rect width="100%" height="100%" fill="url(#hemp)" />
  </svg>
);

/** Music from the listener's Spotify, or a link for its player. */
function MySpotify() {
  const { sound: t } = useMessages(),
    { available, connected, tuned, problem } = useApp((s) => s.spotify);
  return (
    <Group>
      <Label title={t.mine} />
      {connected ? (
        <div className="chips">
          {!tuned && <Chip onClick={tuneToSpotify}>{t.tuneIn}</Chip>}
          <Chip onClick={disconnectSpotify}>{t.disconnect}</Chip>
        </div>
      ) : (
        available && (
          <>
            <button type="button" className="connect" onClick={connectSpotify}>
              {t.connect}
            </button>
            <Note>{t.connectNote}</Note>
          </>
        )
      )}
      {problem && !tuned && (
        <p className="note warn" role="status">
          {t.problems[problem]}
        </p>
      )}
      <LinkForm connected={connected} />
    </Group>
  );
}

function LinkForm({ connected }: { connected: boolean }) {
  const { sound: t } = useMessages(),
    last = useApp((s) => s.settings.musicLink),
    open = useApp((s) => s.link !== null),
    [text, setText] = useState(last),
    [bad, setBad] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!openLink(text)) setBad(true);
    // The player needs the room on a phone.
    else if (innerWidth <= 760) closeTab();
  };
  return (
    <>
      <form className="link" onSubmit={submit} noValidate>
        <input
          type="text"
          inputMode="url"
          autoComplete="off"
          value={text}
          placeholder={t.paste}
          aria-label={t.paste}
          aria-invalid={bad}
          aria-describedby="link-note"
          onChange={(e) => {
            setText(e.target.value);
            setBad(false);
          }}
        />
        <button type="submit">{t.open}</button>
      </form>
      <p id="link-note" className={bad ? 'note warn' : 'note'} aria-live="polite">
        {bad ? t.badLink : connected ? t.linkPlays : t.linkNote}
      </p>
      {open && <Chip onClick={closeLink}>{t.closeLink}</Chip>}
    </>
  );
}
