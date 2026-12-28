import { leaveSpotify, skipSpotify, toggleSpotify } from '@/app/spotify';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';
import { Icon } from './Icon';

/** What the listener's own Spotify is playing, with its cover and buttons. */
export function SpotifyCard({ inert }: { inert: boolean }) {
  const { sound: t } = useMessages(),
    { now, problem } = useApp((s) => s.spotify);
  return (
    <section className="player card" inert={inert} aria-label={t.fromLink}>
      <div className="card-top">
        {/* Spotify asks for its covers unaltered: not cropped, nothing on top, corners of 4 pixels. */}
        {now?.cover && <img src={now.cover} alt="" width="84" height="84" />}
        <div className="card-text">
          <b title={now?.title}>{now ? now.title : t.silent}</b>
          <span title={now?.by}>{now ? now.by : t.silentNote}</span>
        </div>
        <SpotifyMark />
      </div>
      {problem && <p role="status">{t.problems[problem]}</p>}
      {now && (
        <div className="card-bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.min(1, now.at / now.length)})` }} />
        </div>
      )}
      <div className="card-keys">
        <a href={now?.url ?? 'https://open.spotify.com/'} target="_blank" rel="noopener noreferrer">
          {t.openSpotify}
        </a>
        <button type="button" aria-label={t.previous} onClick={() => skipSpotify(-1)}>
          <Icon name="previous" />
        </button>
        <button type="button" className="go" aria-label={now?.playing ? t.stop : t.play} onClick={toggleSpotify}>
          <Icon name={now?.playing ? 'pause' : 'play'} />
        </button>
        <button type="button" aria-label={t.next} onClick={() => skipSpotify(1)}>
          <Icon name="next" />
        </button>
        <button type="button" className="card-close" aria-label={t.leave} title={t.leave} onClick={leaveSpotify}>
          <Icon name="x" />
        </button>
      </div>
    </section>
  );
}

const SpotifyMark = () => (
  <svg className="mark" viewBox="0 0 24 24" role="img" aria-label="Spotify">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);
