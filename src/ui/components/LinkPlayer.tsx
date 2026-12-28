import { closeLink } from '@/app/actions';
import { musicUrl, playerUrl } from '@/domain/musicLink';
import { useMessages } from '../i18n';
import { useApp } from '../useApp';
import { Icon } from './Icon';
import { SpotifyCard } from './SpotifyCard';

/**
 * The listener's own Spotify when the radio is tuned to it, otherwise Spotify's player for a link. Nothing is fetched
 * from Spotify before a link is opened, and turning the sound off takes the player away, because only the player itself
 * can pause its music. It lives outside the sound panel, so the music goes on when the panel closes.
 */
export function LinkPlayer() {
  const { sound: t } = useMessages(),
    link = useApp((s) => s.link),
    playing = useApp((s) => s.playing);
  // Out of sight and out of reach with the rest of the interface, and behind the tall book on a phone.
  const away = useApp((s) => s.hidden || s.breath !== null || (s.tab === 'book' && innerWidth <= 760));
  const tuned = useApp((s) => s.spotify.tuned);
  if (tuned) return <SpotifyCard inert={away} />;
  if (!link || !playing) return null;
  const url = playerUrl(link);
  return (
    <section className="player" inert={away} aria-label={t.fromLink}>
      <iframe
        key={url}
        src={url}
        title={t.fromLink}
        allow="autoplay; encrypted-media; clipboard-write"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="player-keys">
        <a href={musicUrl(link)} target="_blank" rel="noopener noreferrer">
          {t.openSpotify}
        </a>
        <button type="button" aria-label={t.closeLink} title={t.closeLink} onClick={closeLink}>
          <Icon name="x" />
        </button>
      </div>
    </section>
  );
}
