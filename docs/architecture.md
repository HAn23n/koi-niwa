# Architecture

## The rule that shapes everything

Dependencies point one way. ESLint enforces it (`eslint.config.js`).

```
ui ──► app ──► services ──► engine ──► scenes
                  │            │          │
                  └────────────┴──────────┴──► domain ──► shared
```

`engine` and `scenes` know each other: the engine draws what the scenes build. Neither knows the app.

- **domain** holds the rules and the state of the pond. It has no DOM, no WebGL and no timers, so it runs in plain Node, where the unit tests play hours of pond time in seconds.
- When something happens in the domain it **emits an event** (`domain/events.ts`). Sound, saving and the interface listen. A cat does not know that purring makes a sound.
- **ui** reads one store (`app/state.ts`) and calls functions in `app/actions.ts`. React never runs in the frame loop: the store changes only when something worth redrawing happened. Labels that follow the fish are moved directly by `ui/overlay.ts`.

## Starting

`main.tsx` restores the save, then `app/pond.ts`:

1. opens the WebGL2 context, or shows why it cannot;
2. grows the shared garden, then only the season in use, pausing between steps so the loading screen stays alive;
3. compiles the shaders side by side where the driver can;
4. draws one complete frame, shows it, and starts the loop.

Other seasons are built the first time they are chosen.

## One frame

`app/loop.ts`: `update(dt)` moves everything, `simStep()` advances the water in fixed 1/60 s steps, `render()` draws, and the overlay follows. If frames keep coming late the loop lowers the quality tier, then the resolution, and remembers the tier for the next visit.

## Graphics memory and lost contexts

Every GPU object belongs to a **Resource** registered in `engine/gpu.ts`, which can create and destroy its handles from data kept in memory. That one idea covers:

- **shutdown:** `destroyResources()` frees everything;
- **seasons:** a season's `dispose()` releases its meshes, and only the last two seasons stay loaded;
- **a lost context** (driver crash, sleeping phone): all handles are recreated and the fish carry on where they were.

`app/recovery.ts` decides what the player sees. First the pond rebuilds itself. From the second loss within three minutes it also drops a quality tier. After the fourth, or if the context does not return in eight seconds, it offers a reload. The save is written before any of this.

## Saving

One record in localStorage, `koi-niwa`, with a `version`. The same record is the export file. Everything read back goes through `parseSettings`, `parsePets` and `parseBook`, which keep what is valid and drop the rest.

**Changing the shape of the record:** raise `SAVE_VERSION` in `services/storage.ts` and add a step to `MIGRATIONS`. Never edit an old step. A new setting needs neither: old saves simply get its default.

## Caching

| What                    | How long                                           |
| ----------------------- | -------------------------------------------------- |
| `/assets/*` (hashed)    | one year, immutable                                |
| `index.html` and others | always revalidated, so a new release shows at once |
| Live weather            | 15 minutes; up to 6 hours when offline             |
| Seasons on the GPU      | the last two                                       |

`public/_headers` (Cloudflare) and `vercel.json` must agree. A test compares them.

## How to add…

- **a setting:** add it to `Settings`, `DEFAULTS` and either `OPTIONS` or `LIMITS` in `domain/settings.ts`, then a control in one of `ui/tabs`. TypeScript asks for the translations.
- **a season:** write `scenes/seasons/<name>.ts` that returns a `SeasonKit`, and register it in `scenes/seasons/index.ts`. Light tints are in `domain/sky.ts`.
- **a record:** add it to `domain/tracks.ts` and a function to `TRK` in `services/audio/music.ts`.
- **a language:** copy `ui/i18n/en.ts`, translate it, and add it to `Language`, `OPTIONS.lang`, `MESSAGES` and `LOCALES`. The language button in the corner switches between two, so it needs a new design for three.

## Changing how it looks

`npm run test:visual` draws 16 fixed moments. When a change is intended, run it with `-- --update-snapshots` and look at the new pictures before committing them. The garden grows from fixed random seeds, so adding one random call in `scenes/ground.ts`, `canopy.ts` or `foliage.ts` moves everything after it.

## Known limits

- The modelling code in `scenes/` and the shaders are dense and use short maths names. They were moved from a single-file prototype without changing a pixel; tidy them piece by piece, with the visual tests running.
- The focus timer is finished but hidden: `app/features.ts`.
