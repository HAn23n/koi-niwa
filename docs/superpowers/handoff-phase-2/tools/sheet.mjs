// Puts pictures side by side. Usage: node sheet.mjs OUT COLUMNS WIDTH picture...
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const [out, cols, w, ...files] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: cols * w, height: 100 } });
await p.setContent(
  `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:2px;background:#fff">` +
    files
      .map((f) => `<img style="width:100%" src="data:image/jpeg;base64,${readFileSync(f).toString('base64')}">`)
      .join(''),
);
await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 85 });
await b.close();
