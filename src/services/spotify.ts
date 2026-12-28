/**
 * The listener's own Spotify, used as a remote control: the music comes out of their Spotify app. Signing in uses
 * OAuth with PKCE, which needs neither a server nor a secret. The keys stay in this browser and are not part of the
 * saved record, so they never end up in an exported file.
 */
import { type MusicLink, musicUri } from '@/domain/musicLink';

/** The public id of the app registered with Spotify. Without one, signing in is not offered. */
const CLIENT_ID: string = import.meta.env.VITE_SPOTIFY_CLIENT_ID ?? '';
const ACCOUNTS = 'https://accounts.spotify.com',
  PLAYER = 'https://api.spotify.com/v1/me/player',
  SCOPES = 'user-read-playback-state user-modify-playback-state';
const KEYS = 'koi-niwa-spotify',
  LOGIN = 'koi-niwa-spotify-login';

export type SpotifyProblem =
  /** The listener said no. */
  | 'denied'
  /** The way back from Spotify ended in another browser, or took too long. */
  | 'lost'
  /** Signed in, but not on the list of people who may use this app. */
  | 'notAllowed'
  | 'premium'
  /** No Spotify app is open anywhere. */
  | 'noDevice'
  /** Signed out, by Spotify or by the listener there. */
  | 'expired'
  | 'refused'
  | 'offline';
export class SpotifyError extends Error {
  constructor(
    readonly problem: SpotifyProblem,
    /** How long to leave Spotify alone. */
    readonly waitMs = 0,
  ) {
    super(problem);
  }
}

export interface NowPlaying {
  title: string;
  by: string;
  /** Pictures of the cover, or none. */
  cover: string | null;
  url: string;
  playing: boolean;
  at: number;
  length: number;
  /** From 0 to 1. Null where only the device itself can change it, as on an iPhone. */
  volume: number | null;
}

interface Keys {
  access: string;
  refresh: string;
  /** When the access key stops working. */
  until: number;
}

export const canConnect = CLIENT_ID !== '';

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is blocked. Signing in then ends with 'lost'.
  }
}

export const isConnected = () => canConnect && !!read<Keys>(KEYS)?.refresh;
export const disconnect = () => write(KEYS, null);

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const random = () => base64url(crypto.getRandomValues(new Uint8Array(48)));
/** Must match an address registered with Spotify, to the last slash. */
const home = () => `${location.origin}/`;

/** Leaves the page for Spotify's own sign-in. */
export async function signIn() {
  const verifier = random(),
    state = random(),
    hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  write(LOGIN, { verifier, state });
  location.assign(
    `${ACCOUNTS}/authorize?${new URLSearchParams({
      client_id: CLIENT_ID,
      response_type: 'code',
      redirect_uri: home(),
      state,
      scope: SCOPES,
      code_challenge_method: 'S256',
      code_challenge: base64url(new Uint8Array(hash)),
    })}`,
  );
}

/** Finishes signing in when the page was opened by Spotify. False when it was opened in any other way. */
export async function finishSignIn() {
  const query = new URLSearchParams(location.search),
    state = query.get('state'),
    code = query.get('code');
  if (!canConnect || !state || !(code || query.has('error'))) return false;
  // The code works once, so it leaves the address before anything else happens.
  history.replaceState(null, '', location.pathname);
  const login = read<{ verifier: string; state: string }>(LOGIN);
  write(LOGIN, null);
  if (login?.state !== state) throw new SpotifyError('lost');
  if (!code) throw new SpotifyError('denied');
  try {
    await exchange({ grant_type: 'authorization_code', code, redirect_uri: home(), code_verifier: login.verifier });
  } catch {
    // Whatever went wrong, the code is spent and signing in has to start again.
    throw new SpotifyError('lost');
  }
  return true;
}

async function call(url: string, init: RequestInit) {
  const abort = new AbortController(),
    timer = setTimeout(() => abort.abort(), 12_000);
  try {
    return await fetch(url, { ...init, signal: abort.signal });
  } catch {
    throw new SpotifyError('offline');
  } finally {
    clearTimeout(timer);
  }
}

async function exchange(body: Record<string, string>) {
  const response = await call(`${ACCOUNTS}/api/token`, {
    method: 'POST',
    body: new URLSearchParams({ client_id: CLIENT_ID, ...body }),
  });
  if (response.status >= 500 || response.status === 429) throw new SpotifyError('offline', 30_000);
  if (!response.ok) {
    if (body.grant_type !== 'refresh_token') throw new SpotifyError('lost');
    disconnect();
    throw new SpotifyError('expired');
  }
  const { access_token, refresh_token, expires_in } = (await response.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };
  const keys: Keys = {
    access: access_token,
    // Spotify sends a new one only sometimes; until then the old one goes on working.
    refresh: refresh_token ?? body.refresh_token,
    until: Date.now() + (expires_in - 60) * 1000,
  };
  // Disconnected while the answer was on its way: it must not sign the listener in again.
  if (body.grant_type === 'refresh_token' && !read<Keys>(KEYS)) throw new SpotifyError('expired');
  write(KEYS, keys);
  return keys;
}

/** One renewal at a time: a second one with the same key could sign the listener out. */
let renewal: Promise<Keys> | null = null;
async function accessKey() {
  const keys = read<Keys>(KEYS);
  if (!keys?.refresh) throw new SpotifyError('expired');
  if (keys.until > Date.now()) return keys.access;
  renewal ??= exchange({ grant_type: 'refresh_token', refresh_token: keys.refresh }).finally(() => {
    renewal = null;
  });
  return (await renewal).access;
}

async function ask(method: string, path = '', body?: unknown) {
  const response = await call(PLAYER + path, {
    method,
    headers: { Authorization: `Bearer ${await accessKey()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.ok) return response;
  if (response.status === 401) {
    // Taken back before its time. The next request fetches a new one, or finds out that there is none.
    const keys = read<Keys>(KEYS);
    if (keys) write(KEYS, { ...keys, until: 0 });
    throw new SpotifyError('offline');
  }
  if (response.status === 429)
    throw new SpotifyError('offline', (Number(response.headers.get('Retry-After')) || 30) * 1000);
  // Not every refusal is JSON.
  const text = await response.text().catch(() => '');
  if (response.status === 404) throw new SpotifyError('noDevice');
  if (response.status === 403) {
    if (/premium/i.test(text)) throw new SpotifyError('premium');
    throw new SpotifyError(method === 'GET' || /registered/i.test(text) ? 'notAllowed' : 'refused');
  }
  throw new SpotifyError(response.status >= 500 ? 'offline' : 'refused');
}

export function parsePlayback(raw: unknown): NowPlaying | null {
  const { item, device, is_playing, progress_ms } = (raw ?? {}) as {
    item?: {
      name: string;
      duration_ms: number;
      artists?: { name: string }[];
      album?: { images?: { url: string; width: number | null }[] };
      images?: { url: string; width: number | null }[];
      show?: { name: string };
      external_urls?: { spotify?: string };
    } | null;
    device?: { volume_percent: number | null; supports_volume?: boolean };
    is_playing?: boolean;
    progress_ms?: number | null;
  };
  if (!item) return null;
  const images = item.album?.images ?? item.images ?? [];
  return {
    title: item.name,
    by: item.artists?.map((a) => a.name).join(', ') ?? item.show?.name ?? '',
    // The middle size is about 300 pixels wide.
    cover: (images.find((i) => i.width && i.width >= 200 && i.width <= 400) ?? images[0])?.url ?? null,
    url: item.external_urls?.spotify ?? 'https://open.spotify.com/',
    playing: !!is_playing,
    at: progress_ms ?? 0,
    length: item.duration_ms,
    volume: device?.supports_volume && device.volume_percent !== null ? device.volume_percent / 100 : null,
  };
}

/** What the listener's Spotify is playing, on whichever device. Null when it is silent everywhere. */
export async function nowPlaying() {
  const response = await ask('GET', '?additional_types=track,episode');
  return response.status === 204 ? null : parsePlayback(await response.json());
}

/** Goes on with the music, or starts something else. */
export async function play(link?: MusicLink) {
  const uri = link && musicUri(link),
    body = !uri ? undefined : /^(track|episode)$/.test(link.kind) ? { uris: [uri] } : { context_uri: uri };
  try {
    await ask('PUT', '/play', body);
  } catch (error) {
    if (!(error instanceof SpotifyError) || error.problem !== 'noDevice') throw error;
    // Spotify is open but has not played for a while, so it has to be named.
    const { devices } = (await (await ask('GET', '/devices')).json()) as {
      devices: { id: string | null; is_restricted: boolean }[];
    };
    const device = devices.find((d) => d.id && !d.is_restricted);
    if (!device) throw error;
    await ask('PUT', `/play?device_id=${encodeURIComponent(device.id!)}`, body);
  }
}
export const pause = () => ask('PUT', '/pause');
export const skip = (by: number) => ask('POST', by > 0 ? '/next' : '/previous');
export const setVolume = (volume: number) => ask('PUT', `/volume?volume_percent=${Math.round(volume * 100)}`);
