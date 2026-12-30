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

`app/loop.ts`: `update(dt)` moves everything, `simStep()` advances the water in fixed 1/60 s steps, `render()` draws, and the overlay follows.

**Even frames.** `domain/pacing.ts` learns the screen's refresh rate and keeps every picture up for the same number of refreshes: 60 a second on a 120 Hz screen, 72 on 144 Hz. Time steps are rounded to whole refreshes, and the water is drawn between its last two steps (`water.mix`), so motion stays smooth at any rate.

**The garden is a layer.** It is over a million triangles and hardly moves, so `engine/layers.ts` keeps it as a picture with depth. The layer is redrawn a slice at a time, each about the same amount of work, and glides from one finished version to the next so the leaves still sway. Everything that really moves (animals, lamps, falling leaves, water) is drawn over it every frame. The whole layer is redrawn at once only when the camera moves, the light or the garden changes, or lightning strikes. Leaves are stored in upright strips, and strips out of view are skipped, which saves most of the garden on a phone held upright.

**Guests take turns.** The rabbit, the squirrel, the ducks and the owl each know how to come and go; `domain/animals/visits.ts` decides whose turn it is, one at a time with a quiet spell in between. A new guest needs `ready()`, `here()` and `visit()`, and a place in its list. All of them are modelled in `scenes/actors/visitors.ts`; what stands still (gate, snowman, waterfall) is in `scenes/props.ts`.

**Koi live on the graphics card.** One koi is modelled once (`scenes/actors/fish.ts`). Each frame sends only the spines, and the vertex shader bends a copy for every fish. The turtle, the bird and the cat are rigid casts and limbs stamped into one mesh (`scenes/actors/sculpt.ts`).

**Quality.** `domain/quality.ts` turns the setting into a `Graphics` profile. If frames keep coming late the loop steps "automatic" down a profile, then lowers the resolution, and remembers the profile for the next visit. Frames in which the plot's camera moves do not count. "Custom" gives the player every value of the profile.

**Measuring.** `npm run dev`, then open `/tests/bench/` (or `/tests/bench/?place=mine`): it reports how evenly frames arrive, processor time, and graphics time per pass for several settings.

## Two gardens

`domain/place.ts` says which garden is open: `classic`, or `mine`, the plot the player lays out. `place` also holds what differs in size: the frame of the water, the grid of the waves, the depth range, the shadow map. It is chosen once, before the engine starts: `loadSave()` opens the garden that the record or the link (`/?place=mine`) names. Changing gardens saves and loads the page anew (`openPlace()`), so only one of them is ever in memory. The record names the plot only once it has started (`rememberPlace()`), and `?place=` leaves the address at once: when a device cannot run the plot, a reload opens the classic garden. The error screens lead there too.

**Ponds come from cells.** `domain/garden/cells.ts` is a grid of 25 cm cells, water or land. `ponds.ts` rounds the corners and turns them into a `Shore`: the distance to the bank everywhere, and which pond is which. `domain/pond.ts` answers `shoreDist` and `randomSpot` from whichever shore is active, so fish, rain and the ground need not know the garden. For fish a second distance counts streams as land, which keeps each at home.

**Placed things.** Every kind in `domain/garden/catalog.ts` is modelled once, around the origin, in `scenes/items`. `drawPlaced` in `engine/scene.ts` draws it wherever the layout says, through the uniforms `uAt` and `uTurn`. `bindProgram` sets both to "not moved", which is what everything else needs. A model may reach 12 cm beyond its cells, and goes a little below 0 so that it does not float on a bank. Its leaves are shuffled, because often only the first part of them is drawn. The lawn is drawn in the solid shader and has no triangles of its own.

**The camera turns.** `domain/garden/orbit.ts` keeps a point on the plot, a height and an angle; `stepCam` follows it. In the shaders `uYaw` is the angle and `uFree` is 1 on the plot. Patterns of the water are read in the garden's own axes, so they stay put when the camera turns; `toView()` turns their slope into the camera's axes wherever something is shifted on the screen (refraction, reflection, the moon). Anything tied to a spot of the classic picture must be multiplied by `1.-uFree`.

**A moving camera draws a smaller picture.** Every frame then needs the whole garden, so `engine/viewport.ts` keeps two smaller sets of buffers for the plot, one for near and one for far out, and `setDetail()` puts one in `targets`. They also get fewer leaves, each a little bigger (`LEAVES` in `engine/renderer.ts`). The finished picture is drawn in `targets.page` and stretched over the canvas. Once the camera has rested for a few frames, `sharpen()` grows the full-size garden behind the small one, slice by slice, then changes over. New buffers always start sharp. The extra sets take roughly a fifth more graphics memory (worked out, not measured); the classic garden has none.

## Graphics memory and lost contexts

Every GPU object belongs to a **Resource** registered in `engine/gpu.ts`, which can create and destroy its handles from data kept in memory. That one idea covers:

- **shutdown:** `destroyResources()` frees everything;
- **seasons:** a season's `dispose()` releases its meshes, and only the last two seasons stay loaded;
- **a lost context** (driver crash, sleeping phone): all handles are recreated and the fish carry on where they were.

`app/recovery.ts` decides what the player sees. First the pond rebuilds itself. From the second loss within three minutes it also drops a quality profile. After the fourth, or if the context does not return in eight seconds, it offers a reload. The save is written before any of this.

## Saving

One record in localStorage, `koi-niwa`, with a `version`. The same record is the export file. Everything read back goes through `parseSettings`, `parsePets`, `parseBook` and `parseLayout`, which keep what is valid and drop the rest.

**Both gardens are in it.** `pets` are the classic fish; `garden` and `gardenPets` are the player's own garden and its fish, null until it was first opened. Settings and the book are shared, except the number of fish and what only the classic garden has (`CLASSIC_KEYS`), which the plot switches off while it runs. A page writes only the part of the garden it has open. The other part is copied from the record as it is at that moment, because another tab may have changed it.

**The player's garden is stored twice.** A tab from before version 3 that is still open writes a record without `garden` and `gardenPets`. So both also go under a key of their own, `koi-niwa-garden`, which is read only when the record lacks them.

**Importing** checks the file, writes it into localStorage, refuses every later save of the page and loads it anew. A garden missing from the file does not replace the one that is stored.

**Changing the shape of the record:** raise `SAVE_VERSION` in `services/storage.ts` and add a step to `MIGRATIONS`. Never edit an old step. A new setting needs neither: old saves simply get its default.

## Caching

| What                    | How long                                           |
| ----------------------- | -------------------------------------------------- |
| `/assets/*` (hashed)    | one year, immutable                                |
| `index.html` and others | always revalidated, so a new release shows at once |
| Live weather            | 15 minutes; up to 6 hours when offline             |
| Seasons on the GPU      | the last two                                       |

`public/_headers` (Cloudflare) and `vercel.json` must agree. A test compares them.

## Music from Spotify

There are two ways, and both keep the garden's own music silent through `makeRoom` in `app/spotify.ts`.

**The listener's own Spotify.** `services/spotify.ts` signs in with OAuth and PKCE, without a server or a secret, and works as a remote control: the music comes out of the listener's Spotify app. The keys are in localStorage under `koi-niwa-spotify`, outside the saved record, so an exported file never contains them. `app/spotify.ts` asks every few seconds what is playing, only while the radio is tuned to it and the page is in view. The Client ID is `VITE_SPOTIFY_CLIENT_ID` in `.env`; without one the button is not shown. Spotify's Personal tier allows the owner and five more people, added by hand in its dashboard, and controlling music needs Premium.

**A link, for everyone else.** A pasted link is reduced to a kind and an id (`domain/musicLink.ts`) and opened in Spotify's own player, an iframe in `ui/components/LinkPlayer.tsx`. None of Spotify's scripts run on our page, and nothing is requested before a link is opened. The player cannot be paused or turned down from outside, so switching the sound off removes it. The two header files list every Spotify address that is used.

## How to add…

- **a setting:** add it to `Settings`, `DEFAULTS` and either `OPTIONS` or `LIMITS` in `domain/settings.ts`, then a control in one of `ui/tabs`. TypeScript asks for the translations.
- **a season:** write `scenes/seasons/<name>.ts` that returns a `SeasonKit`, and register it in `scenes/seasons/index.ts`. Light tints are in `domain/sky.ts`.
- **a piece of music:** add it to `domain/tracks.ts` and a function to `TRK` in `services/audio/music.ts`. The dial of the radio takes its stops from the same list; eight fit on a phone.
- **a moment in the collection book:** add it to a page in `domain/book.ts`, call `found()` when it happens, and draw it in `ui/components/Sketch.tsx`.
- **a language:** copy `ui/i18n/en.ts`, translate it, and add it to `Language`, `OPTIONS.lang`, `MESSAGES` and `LOCALES`. The language button in the corner switches between two, so it needs a new design for three.

## Changing how it looks

`npm run test:visual` draws 16 fixed moments. When a change is intended, run it with `-- --update-snapshots` and look at the new pictures before committing them. The garden grows from fixed random seeds, so adding one random call in `scenes/ground.ts`, `canopy.ts` or `foliage.ts` moves everything after it.

## Known limits

- The modelling code in `scenes/` and the shaders are dense and use short maths names. They were moved from a single-file prototype without changing a pixel; tidy them piece by piece, with the visual tests running.
- The focus timer is finished but hidden: `app/features.ts`.
