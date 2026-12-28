# Koi Niwa

An interactive koi pond for the browser. WebGL2 without a 3D library, TypeScript, React for the interface only, Vite. Read `docs/architecture.md` before changing the engine; it explains the layers, the frame, the graphics memory and how to add things.

## Working with the owner

- Reply in Thai. Code, comments and commit messages are in English.
- The site is public and just for fun. Thai is the default language, English the second; every visible text needs both (`src/ui/i18n`).
- Player data stays on the device. No accounts, no server. Signing in to Spotify is the one exception, and its keys stay on the device too.
- Ask before adding a runtime dependency. There are only two: react and react-dom.

## Commands

- `npm run dev`: development server. `/tests/bench/` on it measures performance on the real graphics card.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`: quick, run them after every change.
- `npm run test:e2e`, `npm run test:visual`, `npm run test:leaks`: slow (minutes). First time: `npx playwright install chromium`. CI runs all of them on every push to `main`.
- `npm run deploy`: build and publish to Cloudflare. Needs `npx wrangler login` once.

## Rules that are easy to break

- Dependencies go one way: ui → app → services → engine ↔ scenes → domain → shared. ESLint enforces it.
- `src/domain` has no DOM, WebGL or timers. When something happens it emits an event.
- Every GPU object belongs to a Resource registered in `src/engine/gpu.ts`. Never create one outside it: that is what keeps shutdown, lost contexts and leak tests working.
- React must not run inside the frame loop.
- Nothing that moves every frame belongs in the garden layer (`src/engine/layers.ts`). Put it in `drawMovingScenery` or among the actors.
- Give each render target its own buffers. Sharing one multisampled buffer lost pictures on some drivers.
- A look that changed on purpose: `npm run test:visual -- --update-snapshots`, then look at the pictures. Baselines are made on Linux; graphics elsewhere can differ slightly.
- Changing the saved record: raise `SAVE_VERSION` and add a migration (`src/services/storage.ts`). A new setting only needs a default.
- While `npm run dev` runs, tests that import modules directly can load an edited file twice. Restart the server before the visual and leak tests.

## State

- Built but switched off: the focus timer (`src/app/features.ts`). On hold: a phone widget.
- Not tried yet: real phones, screens above 60 Hz.
- Live at https://koi-niwa.rito555za.workers.dev. Cloudflare builds and publishes every push to `main`, whether or not CI passed, so run the quick checks first.
- A different address: change `VITE_SITE_URL` in `.env`. Link previews need it.
