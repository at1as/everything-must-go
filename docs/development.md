# Developing Everything Must Go

[English](../README.md) · [Français](../README.fr.md) · [Mall directory](playing.md)

## Getting started

You’ll need Node.js 22.14 or newer, npm, and a browser with WebGL2. From the project root, install the locked dependencies with `npm ci` and run `npm start` to open the game at [localhost:4173](http://localhost:4173/). If port 4173 is already busy, run `npm run dev` instead and use the address Vite prints.

The automated browser checks launch desktop Google Chrome in disposable Playwright profiles, including Chrome’s touch emulation for mobile viewports.

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks the project and builds the static site into `dist/` |
| `npm run preview` | Serves the latest build locally and prints its URL |
| `npm run offline` | Builds and inlines the JS, CSS, and Three.js licence into `dist/Everything-Must-Go.html` |
| `npm run test:rules` | Verifies save recovery, the floor plan, all 65,536 app subsets, and reversible transitions |
| `npm test` | Runs `test:rules` plus all eight Chrome Playwright suites (including simulated deployment) |
| `npm run test:offline` | Rebuilds the single-file offline export and runs its Chrome suites directly via `file://` |

The dev server and test server are kept separate: by default `npm test` builds into `review/build/`, previews it on a free loopback port, and shuts the server down on exit. To point an individual suite or the performance/audio check at a server you’re already running, set `TEST_URL` (with a trailing slash):

```sh
TEST_URL=http://localhost:4173/ node tests/wave-test.mjs
TEST_URL=http://localhost:4173/ node scripts/measure.mjs
```

Everything written to `review/` and `dist/` is gitignored and disposable; only the curated screenshots in `docs/images/` and the social preview in `public/` are tracked in Git.

## Architecture: how a shop becomes an app

The two columns on the phone match the two sides of the mall concourse. Each shop has a stable numeric ID shared across both languages, its storefront sign, its phone tile, and the save file, while visible order comes from the floor plan (`directoryOrder`). Keep those numeric IDs stable if you ever rearrange the hall.

| Module | Responsibility |
| --- | --- |
| [startup.ts](../src/startup.ts) | WebGL2 renderer setup and fallback recovery screen |
| [storage.ts](../src/storage.ts) | `localStorage` persistence, in-memory fallback, and save-status tracking |
| [data.ts](../src/data.ts) | Shop identities, floor plan, install/uninstall rules, activity state, and save migration |
| [main.ts](../src/main.ts) · [walk.ts](../src/walk.ts) | Input, camera navigation, scene picking, dialogs, and phone HUD |
| [world.ts](../src/world.ts) · [frontage.ts](../src/frontage.ts) | 3D mall geometry, interactive targets, signs, shutters, and window interiors |
| [people.ts](../src/people.ts) · [portraits.ts](../src/portraits.ts) | Character rigs, aisle conversations, booth portraits, and paired notes |
| [wave.ts](../src/wave.ts) · [audio.ts](../src/audio.ts) | Sign-to-phone flight animations, gate timing, and spatial Web Audio |
| [language.ts](../src/language.ts) · [art.ts](../src/art.ts) | EN/FR switching and procedural canvas textures for signs, maps, and print |
| [snow.ts](../src/snow.ts) · [night.ts](../src/night.ts) | The 12-second *Snow Express* short, cinema seats, coats, and their phone apps |
| [postcard.ts](../src/postcard.ts) | Offscreen WebGL renders composited into a local 1080 × 1350 souvenir PNG |

Both modes share one 3D world. During a hall-wide wave, the destination app list is committed before the shutters finish moving, so a reload settles cleanly at the target layout while keeping **Undo** intact. Undoing restores the earlier open/closed mix without rolling back activity choices like a newly chosen coat or where you paused *Snow Express*.

When adding text to a painted 3D texture, wrap it in `translatedArt` (or use `bilingual(...)` with `label(...)`) so it repaints in place on language switch. Photos the player has already captured stay frozen in the language they were taken in. Check both full-width signs and compact phone tiles on narrow viewports.

## Saves and privacy

On a first visit, the game honours the browser’s `prefers-reduced-motion` setting; after that, saved preferences take precedence. The main walk and the 1998 story save under separate `localStorage` keys (`pinWalk` and `pin1`), while active mode, language, and settings live under `pinMode`, `pinLanguage`, and `pinSettings`. If storage is blocked or full, changes stay alive in memory across mode switches and the pause menu lets the player know that reloading will revert to the last successful write.

All artwork, music, and sound effects are generated locally, and every app is an offline simulation—no orders, messages, photos, or payments ever leave the browser. Service names exist purely for the premise and imply no affiliation.

When `PAGES_URL` points to an HTTPS deployment on `jasonwillems.com` (or one of its subdomains), the build injects a small loader for the site’s Google Analytics 4 stream. It checks `location.origin` before loading, records a single page view on load, and sends no custom gameplay events or save data. Local and offline builds omit it entirely.

## Browser test suites

- `refresh-test` — reloads, restart confirmation, language/settings persistence, mode switching under normal/full/blocked storage, and recovery from WebGL2 startup failure.
- `walk-test` — every counter, shop, and app across both sides of a shutter.
- `story-test` — Jo’s two Fridays, rental budget, receipts, the bus, and Replay 2026 state preservation.
- `language-test` — live EN/FR switching on UI and painted 3D textures, keyboard navigation, and guarded shortcut handling.
- `friday-test` — guided walks, keyboard controls, saved photos, legacy saves, and six viewport sizes.
- `hall-test` — standing directory, paired notes, shutter clicks, and returning regulars.
- `wave-test` — touch emulation, undo after reload, reduced motion, and postcard PNG downloads.
- `analytics-test` — in-memory Vite builds with intercepted network requests to verify host isolation and playability with tracking blocked.

## Hosting

Serve the contents of `dist/` after `npm run build`. Because Vite builds with `base: "./"`, the same bundle works at a domain root or under a subdirectory. Setting `PAGES_URL` during the build adds the canonical link, Open Graph / Twitter preview tags, and—on hosted builds—prints the public URL at the bottom of downloaded postcards.

The [GitHub Pages workflow](../.github/workflows/pages.yml) only runs on public repositories (`main` branch). To publish, set **Settings → Pages** to **GitHub Actions** and push to `main`; the workflow reads the site URL directly from Pages, builds `dist/`, and deploys it automatically.

Three.js is included under the [MIT licence](../public/THREE-LICENSE.txt).
