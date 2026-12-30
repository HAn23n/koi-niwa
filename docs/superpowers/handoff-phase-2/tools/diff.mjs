// How far two folders of pictures are apart, channel by channel. Usage: node diff.mjs A B
import { chromium } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
const W = `${import.meta.dirname}/../shots`,
  [a, b] = process.argv.slice(2);
let bad = 0;
const browser = await chromium.launch(),
  page = await browser.newPage();
const uri = (d, f) => 'data:image/jpeg;base64,' + readFileSync(`${W}/${d}/${f}`).toString('base64');
for (const f of readdirSync(`${W}/${a}`)) {
  const r = await page.evaluate(
    async (uris) => {
      const [p, q] = await Promise.all(
        uris.map(async (u) => {
          const i = new Image();
          i.src = u;
          await i.decode();
          const c = document.createElement('canvas');
          c.width = i.width;
          c.height = i.height;
          const x = c.getContext('2d');
          x.drawImage(i, 0, 0);
          return x.getImageData(0, 0, i.width, i.height).data;
        }),
      );
      let max = 0,
        sum = 0,
        over = 0;
      for (let i = 0; i < p.length; i += 4) {
        const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2]));
        max = Math.max(max, d);
        sum += d;
        if (d > 8) over++;
      }
      return { max, mean: +(sum / (p.length / 4)).toFixed(4), 'over 8 %': +((over / (p.length / 4)) * 100).toFixed(3) };
    },
    [uri(a, f), uri(b, f)],
  );
  if (r.mean > 0.01 || r['over 8 %'] > 0.01) bad++;
  console.log(f.padEnd(26), JSON.stringify(r));
}
await browser.close();
console.log(bad ? `${bad} pictures CHANGED` : 'all pictures match within rounding');
process.exit(bad ? 1 : 0);
