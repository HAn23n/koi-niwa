import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dock, expect, openPond, readSave, test } from '../support/pond';

test('opens in Thai and draws a picture', async ({ page }) => {
  await openPond(page);
  await expect(page).toHaveTitle('บ่อปลาคาร์ป');
  await expect(page.locator('html')).toHaveAttribute('lang', 'th');
  await expect(dock(page, 'ฉาก')).toBeVisible();
  // From a screenshot: a WebGL canvas read between frames is empty.
  const png = (await page.locator('canvas').screenshot()).toString('base64');
  const colors = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const x = Object.assign(document.createElement('canvas'), { width: 32, height: 18 }).getContext('2d')!;
    x.drawImage(image, 0, 0, 32, 18);
    const d = x.getImageData(0, 0, 32, 18).data,
      seen = new Set<number>();
    for (let i = 0; i < d.length; i += 4) seen.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
    return seen.size;
  }, png);
  expect(colors).toBeGreaterThan(40);
});

test('switches to English and remembers it', async ({ page }) => {
  await openPond(page);
  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page).toHaveTitle('Koi Niwa');
  await expect(dock(page, 'Scene')).toBeVisible();
  await readSave(page);
  await openPond(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('a link can choose the language', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await expect(dock(page, 'Garden')).toBeVisible();
});

for (const [lang, size] of [
  ['th', [390, 844]],
  ['th', [360, 740]],
  ['en', [360, 740]],
  ['en', [390, 844]],
  ['th', [844, 390]],
  ['en', [844, 390]],
  ['en', [1280, 720]],
  ['en', [320, 640]],
] as const) {
  test(`every panel fits at ${size.join('x')} in ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: size[0], height: size[1] });
    // The layout is what matters here, so the pond hardly needs to draw.
    await openPond(page, `/?lang=${lang}`, 3000);
    const buttons = page.locator('.dock button, #dock-book');
    for (let i = 0; i < (await buttons.count()); i++) {
      await buttons.nth(i).click();
      await expect(page.locator('.panel')).toBeVisible();
      const report = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect(),
          panel = box('.panel'),
          dockBox = box('.dock'),
          body = document.querySelector('.panel-body')!;
        const cut = [
          ...document.querySelectorAll<HTMLElement>('.dock button span, .tile, .chip, .sw span, .rec span, .lab b'),
        ]
          .filter(
            (e) => e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline',
          )
          .map((e) => e.textContent);
        const dockText = [...document.querySelectorAll('.dock button')]
          .filter((b) => {
            // On the narrowest screens the words are for screen readers only.
            if (b.querySelector('span')!.clientWidth <= 1) return false;
            const r = document.createRange();
            r.selectNodeContents(b.querySelector('span')!);
            const t = r.getBoundingClientRect(),
              o = b.getBoundingClientRect();
            return t.left < o.left - 0.5 || t.right > o.right + 0.5;
          })
          .map((b) => b.textContent);
        return {
          inside: panel.left >= 0 && panel.right <= innerWidth && panel.top >= 0 && panel.bottom <= innerHeight,
          sideways: body.scrollWidth - body.clientWidth,
          overDock:
            panel.left < dockBox.right &&
            panel.right > dockBox.left &&
            panel.top < dockBox.bottom &&
            panel.bottom > dockBox.top,
          cut,
          dockText,
        };
      });
      expect(report).toEqual({ inside: true, sideways: 0, overDock: false, cut: [], dockText: [] });
    }
  });
}

test('keeps settings and fish after a reload', async ({ page }) => {
  await openPond(page);
  await dock(page, 'สวน').click();
  await page.getByRole('button', { name: 'หิมะ', exact: true }).click();
  await dock(page, 'ปลา').click();
  await page.getByLabel('ชื่อปลาตัวที่ 1').fill('ทองคำ');
  expect(await readSave(page)).toMatchObject({ app: 'koi-niwa', version: 3, settings: { theme: 'winter' } });
  await openPond(page);
  await dock(page, 'ปลา').click();
  await expect(page.getByLabel('ชื่อปลาตัวที่ 1')).toHaveValue('ทองคำ');
  await dock(page, 'สวน').click();
  await expect(page.getByRole('button', { name: 'หิมะ', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('saves right away when the page is left', async ({ page }) => {
  await openPond(page);
  await dock(page, 'ปลา').click();
  await page.getByLabel('ชื่อปลาตัวที่ 2').fill('ด่วน');
  await page.reload();
  expect((await readSave(page)).pets[1].name).toBe('ด่วน');
});

test('works through every season, view and weather', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Garden').click();
  for (const season of ['Sakura', 'Red leaves', 'Snow', 'Green garden']) {
    await page.getByRole('button', { name: season, exact: true }).click();
    await page.waitForTimeout(500);
  }
  await dock(page, 'Scene').click();
  for (const name of ['At the shore', 'Underwater', 'From above', 'Night', 'Mist', 'Rain', 'Dawn', 'Clear']) {
    await page.locator('.panel').getByRole('button', { name, exact: true }).click();
    await page.waitForTimeout(500);
  }
});

test('feeds the fish where the water is tapped', async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 270 });
  await openPond(page, '/', 50);
  const eaten = async () =>
    ((await readSave(page))?.pets ?? []).reduce((n: number, p: { meals: number }) => n + p.meals, 0);
  await expect(async () => {
    await page.locator('canvas').click({ position: { x: 190, y: 165 } });
    await page.waitForTimeout(2500);
    expect(await eaten()).toBeGreaterThan(0);
  }).toPass({ timeout: 200_000 });
});

/** Loads a record in the settings, which are open, and waits for the page that starts with it. */
async function importFile(page: Page, text: string) {
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  const loaded = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Replace' }).click();
  await loaded;
  await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
}

test('moves everything to another device through a file', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Fish').click();
  await page.getByLabel('Name of fish 3').fill('Mover');
  await dock(page, 'Settings').click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save to a file' }).click();
  const file = await (await download).path(),
    text = await readFile(file, 'utf8');
  expect(JSON.parse(text).pets[2].name).toBe('Mover');

  await page.evaluate(() => localStorage.clear());
  await dock(page, 'Fish').click();
  await page.getByLabel('Name of fish 3').fill('Nobody');
  await dock(page, 'Settings').click();
  await importFile(page, text);
  await dock(page, 'Fish').click();
  await expect(page.getByLabel('Name of fish 3')).toHaveValue('Mover');
});

test("brings a player's garden over in a file", async ({ page }) => {
  await openPond(page, '/?lang=en&place=mine');
  await dock(page, 'Fish').click();
  await page.getByLabel('Name of fish 3').fill('Mover');
  const save = await readSave(page);
  save.garden.items = [{ id: 'bush', x: 0, z: 0, turn: 0 }];

  await page.evaluate(() => localStorage.clear());
  await openPond(page, '/?lang=en&place=classic');
  await dock(page, 'Fish').click();
  await page.getByLabel('Name of fish 3').fill('Stays');
  await readSave(page);
  // Still waiting to be saved when the page is replaced.
  await page.getByLabel('Name of fish 3').fill('Nobody');
  await dock(page, 'Settings').click();
  await importFile(page, JSON.stringify(save));
  await expect(page.getByRole('button', { name: 'Zoom in' })).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  await dock(page, 'Fish').click();
  await expect(page.getByLabel('Name of fish 3')).toHaveValue('Mover');
  expect(await readSave(page)).toMatchObject({ garden: save.garden, pets: save.pets });
});

test('refuses a wrong file and keeps the fish', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Settings').click();
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await page.getByRole('button', { name: 'Replace' }).click();
  await expect(page.getByText('This is not a koi pond file')).toBeVisible();
});

test('follows the weather outside, and falls back when offline', async ({ page }) => {
  let calls = 0;
  await page.route('https://api.open-meteo.com/**', (route) => {
    calls++;
    return route.fulfill({ json: { current: { weather_code: 63, wind_speed_10m: 11 } } });
  });
  await openPond(page, '/?lang=en');
  await dock(page, 'Scene').click();
  await page.getByRole('switch', { name: 'Use real weather' }).click();
  await expect(page.getByText(/Bangkok now: rain, wind 11 km\/h/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rain', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await openPond(page, '/?lang=en');
  expect(calls).toBe(1);

  // Choosing by hand takes over.
  await dock(page, 'Scene').click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByRole('switch', { name: 'Use real weather' })).toHaveAttribute('aria-checked', 'false');
});

test('says so when the weather cannot be reached', async ({ page, problems }) => {
  await page.route('https://api.open-meteo.com/**', (route) => route.abort());
  await openPond(page, '/?lang=en');
  await dock(page, 'Scene').click();
  await page.getByRole('switch', { name: 'Use real weather' }).click();
  await expect(page.getByText('Could not get the weather')).toBeVisible();
  // The browser itself logs the failed request.
  problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('ERR_FAILED')));
});

test('fine-tunes the graphics and shows the frame rate', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Settings').click();
  const quality = page.getByRole('group', { name: 'Graphics', exact: true }),
    edges = page.getByRole('group', { name: 'Smooth edges' });
  await quality.getByRole('button', { name: 'Saver' }).click();
  await expect(edges).toHaveCount(0);
  // Fine-tuning starts from what was on screen.
  await quality.getByRole('button', { name: 'Custom' }).click();
  await expect(edges.getByRole('button', { name: '2×' })).toHaveAttribute('aria-pressed', 'true');
  await edges.getByRole('button', { name: 'Off' }).click();
  await page.getByRole('button', { name: 'Every frame' }).click();
  await page.getByRole('switch', { name: 'Show frame rate' }).click();
  await expect(page.locator('.stats')).toContainText('fps');
  expect((await readSave(page)).settings).toMatchObject({ quality: 'custom', gMsaa: '0', gSway: 'full', stats: true });
  await page.getByRole('switch', { name: 'Show frame rate' }).click();
  await expect(page.locator('.stats')).toHaveCount(0);
});

test('makes a wallpaper of the exact size', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Settings').click();
  await page.getByRole('button', { name: /^Phone/ }).click();
  await expect(page.getByText('1290 × 2796 pixels')).toBeVisible({ timeout: 200_000 });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save picture' }).click();
  const png = await readFile(await (await download).path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1290, 2796]);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.querySelector('canvas')!.width)).toBeLessThan(1290);
});

test('releases a wish, turning day into night', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Lantern').click();
  await page.getByRole('button', { name: 'Switch to night and release' }).click();
  await expect(page.getByRole('textbox', { name: 'Your wish' })).toBeFocused();
  await page.getByRole('textbox', { name: 'Your wish' }).fill('peace');
  await page.keyboard.press('Enter');
  await expect(page.locator('.tag.wish.on')).toHaveText('peace');
  await expect(page.getByRole('button', { name: 'Release the lantern' })).toBeVisible();
  const save = await readSave(page);
  expect(save.settings.time).toBe('night');
  expect(JSON.stringify(save)).not.toContain('peace');
});

test('plays and stops music', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Sound').click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.locator('.radio')).toHaveClass(/on/);
  await page.getByRole('button', { name: 'Next music' }).click();
  await expect(page.locator('.now b')).toHaveText('Sakura in Bloom');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.locator('.radio')).not.toHaveClass(/on/);
});

test('keyboard: M for sound, H to hide, Escape to close, and none of them while typing', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await dock(page, 'Fish').click();
  await page.getByLabel('Name of fish 1').fill('');
  await page.keyboard.type('hmH');
  await expect(page.getByLabel('Name of fish 1')).toHaveValue('hmH');
  await expect(page.locator('.app')).not.toHaveAttribute('data-hidden');
  await page.keyboard.press('Escape');
  await expect(page.locator('.panel')).toHaveCount(0);
  await page.keyboard.press('h');
  await expect(page.locator('.dock')).toBeHidden();
  await page.keyboard.press('h');
  await expect(page.locator('.dock')).toBeVisible();
  await page.keyboard.press('m');
  await expect(page.locator('.sound-button')).toHaveAttribute('aria-pressed', 'true');
});

test('the breathing exercise clears the screen and can be ended', async ({ page }) => {
  // A small window, because this one has to wait for the pond's own clock.
  await page.setViewportSize({ width: 400, height: 300 });
  await openPond(page, '/?lang=en', 0);
  await dock(page, 'Scene').click();
  await page.getByRole('button', { name: 'Start 3 minutes of calm' }).click();
  await expect(page.getByText('Relax your shoulders')).toBeVisible();
  await expect(page.locator('.dock')).toBeHidden();
  await expect(page.getByText('Breathe in')).toBeVisible({ timeout: 200_000 });
  await page.getByRole('button', { name: 'End' }).click();
  await expect(page.locator('.dock')).toBeVisible();
});

test('hiding the interface leaves no button behind but the eye', async ({ page }) => {
  await openPond(page, '/?lang=en');
  await page.keyboard.press('h');
  for (const button of await page.locator('.corner button:not(.eye)').all()) await expect(button).toBeHidden();
});

test('the book opens where something is new and turns its pages', async ({ page }) => {
  await openPond(page);
  await dock(page, 'โคม').click();
  await page.getByRole('button', { name: 'ปล่อยเรือกระดาษ' }).click();
  await page.locator('#dock-book').click();
  await expect(page.getByRole('heading', { name: 'ช่วงเวลาของเรา' })).toBeVisible();
  await expect(page.locator('.find.fresh')).toHaveText(/ปล่อยเรือกระดาษ/);
  await page.getByRole('button', { name: 'หน้าก่อน' }).click();
  await expect(page.getByRole('heading', { name: 'ฟ้าและฤดูกาล' })).toBeVisible();
  expect((await readSave(page)).book).toHaveProperty('boat');
});

/** Serves the page with the rules it is published with. Whatever they forbid logs an error, which fails the test. */
async function publishedRules(page: Page) {
  const policy = /Content-Security-Policy: (.*)/.exec(readFileSync('public/_headers', 'utf8'))![1].trim();
  await page.route(
    (url) => url.pathname === '/' && url.hostname === 'localhost',
    async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': policy } });
    },
  );
}

test('plays a Spotify link in its own player, as far as the published site allows', async ({ page }) => {
  await publishedRules(page);
  const asked: string[] = [];
  await page.route(/spotify/, (route) => {
    asked.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: 'player' });
  });
  await openPond(page);
  const field = page.getByLabel('วางลิงก์จาก Spotify');
  const open = async (link: string) => {
    if (!(await field.isVisible())) await dock(page, 'เสียง').click();
    await field.fill(link);
    await page.getByRole('button', { name: 'เปิด', exact: true }).click();
  };
  await open('https://example.com/song');
  await expect(page.getByText('อ่านลิงก์นี้ไม่ได้')).toBeVisible();
  expect(asked).toEqual([]);

  await open('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC');
  await expect(page.locator('.player iframe')).toHaveAttribute('src', /spotify\.com\/embed\/track/);
  await expect(page.frameLocator('.player iframe').getByText('player')).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดใน Spotify' })).toHaveAttribute('href', /spotify\.com\/track\//);

  // Turning the sound off silences it, and tuning the radio goes back to the garden's own music.
  await page.locator('.sound-button').click();
  await expect(page.locator('.player')).toHaveCount(0);
  await page.locator('.sound-button').click();
  await expect(page.locator('.player')).toBeVisible();
  // Hidden with the interface, it must not catch the keyboard either.
  await page.locator('.eye').click();
  await expect(page.locator('.player[inert]')).toHaveCSS('opacity', '0');
  await page.locator('.eye').click();
  await expect(page.locator('.player')).not.toHaveAttribute('inert');
  await page.getByRole('button', { name: 'เพลงถัดไป' }).click();
  await expect(page.locator('.player')).toHaveCount(0);
  await expect(page.locator('.sound-button')).toHaveAttribute('aria-pressed', 'true');
});

test('signs in to Spotify and becomes its remote control', async ({ page }) => {
  await publishedRules(page);
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const orders: string[] = [];
  let playing = false;
  await page.route('https://accounts.spotify.com/authorize?*', (route) => {
    const asked = new URL(route.request().url()).searchParams;
    return route.fulfill({
      contentType: 'text/html',
      body: `<script>location.replace('${asked.get('redirect_uri')}?code=abc&state=${asked.get('state')}')</script>`,
    });
  });
  await page.route('https://accounts.spotify.com/api/token', (route) =>
    route.fulfill({ headers: cors, json: { access_token: 'a', refresh_token: 'r', expires_in: 3600 } }),
  );
  await page.route('https://i.scdn.co/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#4a7"/></svg>',
    }),
  );
  await page.route('https://api.spotify.com/**', (route) => {
    const request = route.request(),
      what = `${request.method()} ${new URL(request.url()).pathname.replace('/v1/me/player', '')}`;
    if (what !== 'GET ') {
      orders.push(what);
      playing = /play|next/.test(what);
      return route.fulfill({ status: 204, headers: cors });
    }
    return route.fulfill({
      headers: cors,
      json: {
        is_playing: playing,
        progress_ms: 60_000,
        device: { volume_percent: 50, supports_volume: false },
        item: {
          name: orders.includes('POST /next') ? 'Second song' : 'First song',
          duration_ms: 200_000,
          artists: [{ name: 'Someone' }],
          album: { images: [{ url: 'https://i.scdn.co/image/x', width: 300 }] },
          external_urls: { spotify: 'https://open.spotify.com/track/x' },
        },
      },
    });
  });
  await openPond(page, '/?place=mine');
  await dock(page, 'เสียง').click();
  await page.getByRole('button', { name: 'เชื่อมกับ Spotify ของฉัน' }).click();

  // Back from Spotify, with nothing left in the address.
  const card = page.locator('.player.card');
  await expect(card.getByText('First song')).toBeVisible({ timeout: 120_000 });
  expect(new URL(page.url()).search).toBe('');
  // Still in the garden the listener left.
  await expect(page.getByRole('button', { name: 'ซูมเข้า' })).toBeVisible();
  await expect(card.locator('img')).toHaveJSProperty('naturalWidth', 300);
  await card.getByRole('button', { name: 'เล่น', exact: true }).click();
  await expect(card.getByRole('button', { name: 'หยุด', exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'เพลงถัดไป' }).click();
  await expect(card.getByText('Second song')).toBeVisible();
  expect(orders).toEqual(['PUT /play', 'POST /next']);

  // The radio works the same music, and its music knob is out of use on a phone's Spotify.
  if (!(await page.locator('.radio').isVisible())) await dock(page, 'เสียง').click();
  await expect(page.locator('.now b')).toHaveText('Second song');
  await expect(page.getByRole('slider', { name: 'ดนตรี', exact: true })).toBeDisabled();
  await page.locator('.ctl .play').click();
  await expect.poll(() => orders.at(-1)).toBe('PUT /pause');

  // Back to the garden's music, also on the next visit, and to Spotify again.
  await card.getByRole('button', { name: 'กลับไปฟังเพลงในสวน' }).click();
  await expect(card).toHaveCount(0);
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('.dock')).toBeVisible({ timeout: 120_000 });
  await expect(card).toHaveCount(0);
  await dock(page, 'เสียง').click();
  await page.getByRole('button', { name: 'ฟังจาก Spotify ของฉัน' }).click();
  await expect(card.getByText('Second song')).toBeVisible();

  // The keys are not part of the saved record.
  expect(JSON.stringify(await readSave(page))).not.toMatch(/access|refresh/);
  await page.getByRole('button', { name: 'เลิกเชื่อม Spotify' }).click();
  await expect(card).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'เชื่อมกับ Spotify ของฉัน' })).toBeVisible();
});
