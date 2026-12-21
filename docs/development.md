# Developing Everything Must Go

[English](../README.md) · [Français](../README.fr.md) · [Mall directory](playing.md)

## First run

Use Node.js 22.14 or newer with npm. Run `npm ci` from the project root. It installs the packages locked in `package-lock.json`. Run `npm start` to serve [localhost:4173](http://localhost:4173/). If that port is in use, stop the other server or run `npm run dev` and open the address Vite prints.

The game needs WebGL2. Use desktop Google Chrome for the story and the automated checks. Playwright launches Chrome in disposable profiles. The walk also supports touch, which the test suite exercises through Chrome emulation.

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks the game and builds the static site in `dist/` |
| `npm run preview` | Serves the most recent build and prints the local URL |
| `npm run offline` | Builds and inlines the game, styles and Three.js licence into `dist/Everything-Must-Go.html` |
| `npm run test:rules` | Checks save recovery, the floor plan, every subset of installed apps and reversible transitions |
| `npm test` | Runs the rules and eight Chrome suites, including a simulated deployment |
| `npm run test:offline` | Rebuilds the single file and exercises it directly in Chrome |

The dev server and test server are separate. By default the tests create `review/build/`, serve it on an available loopback port, and close that server on exit. Set `TEST_URL` to an existing game URL with a trailing slash to exercise a specific build. For example, with the game served on port 4173, run

```sh
TEST_URL=http://localhost:4173/ node tests/wave-test.mjs
TEST_URL=http://localhost:4173/ node scripts/measure.mjs
```

The capture files under `review/tests/` are disposable. Only selected screenshots in `docs/images/` and the social preview in `public/` belong in the repository. The offline export is a build product.

## How a shop becomes an app

The two columns of the phone follow the two sides of the concourse. A shop's ID stays the same in both languages, on its sign, in its phone slot and in the save file. The visible order comes from the floor plan. Keep those IDs stable when changing the layout.

| Code | Responsibility |
| --- | --- |
| [startup.ts](../src/startup.ts) | 3D renderer initialization and WebGL recovery message |
| [storage.ts](../src/storage.ts) | Browser saves, unsaved changes and storage status |
| [data.ts](../src/data.ts) | Shop identities, paired rows, install and uninstall rules, activity state and save migration |
| [main.ts](../src/main.ts) · [walk.ts](../src/walk.ts) | Input, navigation, scene interactions, panels and phone controls |
| [world.ts](../src/world.ts) · [frontage.ts](../src/frontage.ts) | Architecture, interactive geometry, signs, shutters and the view through each window |
| [people.ts](../src/people.ts) · [portraits.ts](../src/portraits.ts) | Character poses, conversations across the aisle, portraits and notes |
| [wave.ts](../src/wave.ts) · [audio.ts](../src/audio.ts) | The journey between a projected sign and its live phone slot, with gate timing and spatial sound |
| [language.ts](../src/language.ts) · [art.ts](../src/art.ts) | Language selection and painted textures for signs, maps, packaging and print |
| [snow.ts](../src/snow.ts) · [night.ts](../src/night.ts) | The twelve-second film, cinema seats, coats and their matching apps |
| [postcard.ts](../src/postcard.ts) | Offscreen renders of the mall and chosen storefront for a local 1080 × 1350 PNG |

The game renders one shared world. In the hall, the app list records the destination of each shutter before it moves. If you reload during the sequence, the shutters settle at that destination. Undo restores the earlier layout and preserves activity choices such as a new coat or the last frame of the film.

When adding text to a painted sign, use `translatedArt` or the existing bilingual draw callback so it refreshes in place. Captured photographs keep their original language. Check both the full-size sign and its projected icon in a narrow viewport.

## Saves and privacy

A new player starts with the browser’s reduced motion preference. Saved options take precedence on later visits. The walk and the story use separate browser storage keys, `pinWalk` and `pin1`. The active mode, language and options use `pinMode`, `pinLanguage` and `pinSettings`. If a write fails, the game keeps that change in memory through mode switches and shows a warning in the pause menu. Refreshing reads the last successful save. A different hostname, port or standalone file can have separate progress.

The project generates its own artwork, music and sound effects. The phone runs local simulations. No order, message, photo, purchase or payment leaves the game. The service names describe the premise and imply no affiliation.

The hosted game uses the same Google Analytics 4 web stream as the main site. The Google tag records the page view on load. Entering a shop, changing languages and installing an app do not create page views. The game sends no custom gameplay events or save data to Analytics.

The build includes the tag only when `PAGES_URL` points to the HTTPS site at `jasonwillems.com` or one of its subdomains. The browser also checks the configured origin before loading the tag. Ordinary local and offline builds omit it.

## Browser coverage

- `refresh-test` checks reloads, restart confirmation, language, settings, switching modes with normal, full and disabled storage, and retrying after graphics initialization fails.
- `walk-test` exercises every counter, shop and app, including choices made on either side of a shutter.
- `story-test` follows Jo’s two Fridays, rental money, receipts and the bus.
- `language-test` checks translations on both the interface and painted objects.
- `friday-test` exercises guided travel, keyboard controls, photos, old saves and six viewport sizes.
- `hall-test` checks the directory, paired notes, shutter interactions and returning people.
- `wave-test` checks touch input, undo after a reload, reduced motion and the actual postcard downloads.
- `analytics-test` builds the game in memory and intercepts every request to test subdomain and project hosting without sending visits to Google.

## Hosting

Serve the contents of `dist/` after `npm run build`. Vite uses relative asset paths, so the same build works at a site root or in a subdirectory. For a self-hosted build, set `PAGES_URL` to the final site URL to include a canonical link and a large social preview. Ordinary local builds omit those links.

The [GitHub Pages workflow](../.github/workflows/pages.yml) skips private repositories. To publish a public copy, select **GitHub Actions** under **Settings → Pages** and run the workflow on `main`. Later pushes to `main` build the site again. Only the generated `dist/` directory is deployed. The workflow reads the deployment address from Pages, so a custom domain on the parent account needs no project-specific address in the source.

Three.js ships with its [MIT licence](../public/THREE-LICENSE.txt). The licence covers Three.js.
