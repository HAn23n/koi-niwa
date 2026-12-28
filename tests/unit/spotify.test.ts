import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
type Answer = { status: number; body?: unknown; headers?: Record<string, string> };
let answers: Record<string, Answer | Answer[]>, asked: { what: string; body: string; key: string | null }[];
let spotify: typeof import('@/services/spotify');

const ID = '4uLU6hMCjMI75M1A2tKUQC';
const keys = (until: number) => store.set('koi-niwa-spotify', JSON.stringify({ access: 'old', refresh: 'r1', until }));
const saved = () => JSON.parse(store.get('koi-niwa-spotify') ?? 'null');
const problem = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (e) => e.problem,
  );

beforeEach(async () => {
  store.clear();
  asked = [];
  answers = {};
  vi.stubEnv('VITE_SPOTIFY_CLIENT_ID', 'client');
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  vi.stubGlobal('location', { origin: 'https://pond.test', search: '', pathname: '/', assign: vi.fn() });
  vi.stubGlobal('history', { replaceState: vi.fn() });
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const what = `${init.method} ${url.replace('https://api.spotify.com/v1/me/player', '').replace('https://accounts.spotify.com', '')}`;
    asked.push({ what, body: String(init.body ?? ''), key: new Headers(init.headers).get('Authorization') });
    const listed = answers[what] ?? { status: 204 },
      { status, body, headers } = Array.isArray(listed) ? listed.shift()! : listed;
    return new Response(body === undefined ? null : JSON.stringify(body), { status, headers });
  });
  vi.resetModules();
  spotify = await import('@/services/spotify');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('signing in to Spotify', () => {
  const comeBack = (search: string) => Object.assign(location, { search });
  const leave = async () => {
    await spotify.signIn();
    return new URL(vi.mocked(location.assign).mock.calls[0][0] as string).searchParams;
  };

  it('proves with the verifier that it is the same browser', async () => {
    const sent = await leave();
    expect(sent.get('redirect_uri')).toBe('https://pond.test/');
    comeBack(`?code=abc&state=${sent.get('state')}`);
    answers['POST /api/token'] = { status: 200, body: { access_token: 'a', refresh_token: 'r', expires_in: 3600 } };
    expect(await spotify.finishSignIn()).toBe(true);
    const verifier = new URLSearchParams(asked[0].body).get('code_verifier')!,
      hash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    expect(hash.toString('base64url')).toBe(sent.get('code_challenge'));
    expect(verifier.length).toBeGreaterThanOrEqual(43);
    expect(spotify.isConnected()).toBe(true);
    expect(history.replaceState).toHaveBeenCalled();
  });
  it('asks to start again when the code could not be used', async () => {
    const sent = await leave();
    comeBack(`?code=abc&state=${sent.get('state')}`);
    answers['POST /api/token'] = { status: 503 };
    expect(await problem(spotify.finishSignIn())).toBe('lost');
    expect(spotify.isConnected()).toBe(false);
  });
  it('refuses an answer it did not ask for', async () => {
    await leave();
    comeBack('?code=abc&state=forged');
    expect(await problem(spotify.finishSignIn())).toBe('lost');
    expect(asked).toEqual([]);
  });
  it('tells a refusal from an ordinary visit', async () => {
    comeBack('?lang=en');
    expect(await spotify.finishSignIn()).toBe(false);
    const sent = await leave();
    comeBack(`?error=access_denied&state=${sent.get('state')}`);
    expect(await problem(spotify.finishSignIn())).toBe('denied');
  });
});

describe('the remote control', () => {
  it('renews an old key once, and keeps the renewal key when no new one comes', async () => {
    keys(0);
    answers['POST /api/token'] = { status: 200, body: { access_token: 'new', expires_in: 3600 } };
    await Promise.all([spotify.pause(), spotify.nowPlaying()]);
    expect(asked.filter((a) => a.what === 'POST /api/token')).toHaveLength(1);
    expect(asked.at(-1)!.key).toBe('Bearer new');
    expect(saved().refresh).toBe('r1');
  });
  it('signs out only when Spotify takes the key back', async () => {
    keys(0);
    answers['POST /api/token'] = [{ status: 503 }, { status: 400, body: { error: 'invalid_grant' } }];
    expect(await problem(spotify.pause())).toBe('offline');
    expect(spotify.isConnected()).toBe(true);
    expect(await problem(spotify.pause())).toBe('expired');
    expect(spotify.isConnected()).toBe(false);
  });
  it('still pauses, but stays signed out, when a renewal ends after disconnecting', async () => {
    keys(0);
    answers['POST /api/token'] = { status: 200, body: { access_token: 'new', expires_in: 3600 } };
    const late = problem(spotify.pause());
    spotify.disconnect();
    expect(await late).toBeNull();
    expect(asked.at(-1)).toMatchObject({ what: 'PUT /pause', key: 'Bearer new' });
    expect(spotify.isConnected()).toBe(false);
  });
  it('wakes a Spotify that is open but idle', async () => {
    keys(Date.now() + 1e6);
    answers['PUT /play'] = { status: 404 };
    answers['GET /devices'] = { status: 200, body: { devices: [{ id: 'tv', is_restricted: true }, { id: 'phone' }] } };
    await spotify.play({ kind: 'track', id: ID });
    expect(asked.at(-1)).toMatchObject({
      what: 'PUT /play?device_id=phone',
      body: `{"uris":["spotify:track:${ID}"]}`,
    });
    await spotify.play({ kind: 'playlist', id: ID });
    expect(asked.at(-1)!.body).toBe(`{"context_uri":"spotify:playlist:${ID}"}`);
    answers['GET /devices'] = { status: 200, body: { devices: [] } };
    expect(await problem(spotify.play())).toBe('noDevice');
  });
  it('names each refusal', async () => {
    keys(Date.now() + 1e6);
    answers['PUT /pause'] = [
      { status: 403, body: { error: { reason: 'PREMIUM_REQUIRED' } } },
      { status: 403, body: { error: { reason: 'UNKNOWN' } } },
    ];
    expect(await problem(spotify.pause())).toBe('premium');
    expect(await problem(spotify.pause())).toBe('refused');
    answers['GET ?additional_types=track,episode'] = [
      { status: 403, body: 'User not registered' },
      { status: 429, headers: { 'Retry-After': '90' } },
    ];
    expect(await problem(spotify.nowPlaying())).toBe('notAllowed');
    await expect(spotify.nowPlaying()).rejects.toMatchObject({ problem: 'offline', waitMs: 90_000 });
  });
  it('reads songs, podcasts and silence', () => {
    const song = {
      is_playing: true,
      progress_ms: 5,
      device: { volume_percent: 40, supports_volume: true },
      item: {
        name: 'Song',
        duration_ms: 10,
        artists: [{ name: 'A' }, { name: 'B' }],
        album: {
          images: [
            { url: 'big', width: 640 },
            { url: 'mid', width: 300 },
          ],
        },
        external_urls: { spotify: 'https://open.spotify.com/track/x' },
      },
    };
    expect(spotify.parsePlayback(song)).toMatchObject({ title: 'Song', by: 'A, B', cover: 'mid', volume: 0.4, at: 5 });
    expect(
      spotify.parsePlayback({
        ...song,
        device: { volume_percent: 100, supports_volume: false },
        item: { name: 'Talk', duration_ms: 9, show: { name: 'Show' }, images: [{ url: 'one', width: null }] },
      }),
    ).toMatchObject({ by: 'Show', cover: 'one', volume: null });
    expect(spotify.parsePlayback({ item: null })).toBeNull();
    expect(spotify.parsePlayback(undefined)).toBeNull();
  });
});
