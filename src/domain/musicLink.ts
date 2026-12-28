/** Something on Spotify. Only the kind and the id are kept; the address of the player is always built here. */
export interface MusicLink {
  kind: string;
  id: string;
}

const PATH = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{22})\/?$/;

/** Reads a link copied from Spotify's share button, or a spotify: address. */
export function parseMusicLink(text: string): MusicLink | null {
  const trimmed = text.trim(),
    uri = /^spotify:(\w+):(\w+)$/.exec(trimmed);
  let url: URL;
  try {
    url = new URL(
      uri ? `https://open.spotify.com/${uri[1]}/${uri[2]}` : /^https?:/i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
  } catch {
    return null;
  }
  const found = url.hostname === 'open.spotify.com' && PATH.exec(url.pathname);
  return found ? { kind: found[1], id: found[2] } : null;
}

/** The address of Spotify's own player. */
export const playerUrl = ({ kind, id }: MusicLink) => `https://open.spotify.com/embed/${kind}/${id}`;
