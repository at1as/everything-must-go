# Everything Must Go

Friday night at Les Galeries du Pin, Montréal. A local first-person game for desktop Chrome with WebGL2.

## Play

Use Node 22.14 and the installed Google Chrome. From this checkout run

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

Open [the production preview](http://127.0.0.1:4173/). For development use `npm run dev -- --host 127.0.0.1`. The static build lives in `dist/` with relative paths. Serve it over HTTP. Saves belong to the browser origin, so changing ports gives you a different save.

Walk straight to the first pair of shops. On your right, look under NOUVEAUTÉS. Aim the small dot at a cover, press E, and flip it with F. Carry a favourite and keep looking. When you're ready, find CAISSE by the window. Across the hall, aim at a sleeve to listen.

| Control | Action |
| --- | --- |
| WASD | Walk |
| Drag on the scene or use arrow keys | Look |
| Click empty space | Capture mouse if Chrome allows it |
| E or click | Interact with the object under the centre dot |
| F, drag or left/right arrows | Turn case |
| R | Toggle large print |
| C | Revisit carried case |
| Tab | Note or phone |
| Esc | Back out, release mouse or pause |

Use the pause menu for audio, captions, motion, rendering quality, sensitivity and starting over. The first gesture starts sound.

## Checks

With the production preview still running, use a second terminal with the same Node PATH.

```sh
npm test
node measure.mjs
node --experimental-strip-types rules.mjs
```

The first command drives local Chrome via Playwright, advances the browser clock for repeatable movement, and writes 1440 × 900 screenshots to review/pass2. It uses a disposable profile. The second takes a short real-time frame and Web Audio sample while walking and checks mute. The third exercises save recovery and install rules with Node 22. See the handoff for scope and results.

## Credits

Three.js is bundled under the [MIT licence](public/THREE-LICENSE.txt). Vite, TypeScript, type declarations and Playwright are development and test tools. The drawings, texture generation, music and sounds are original to this project. Fonts use the local browser's system faces. No asset service or runtime network dependency is required.

## Pass 2 review

To keep the previous build running, use Node 22 as above and a separate output folder and port.

```sh
npm run build -- --outDir dist-pass2
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort --outDir dist-pass2
```

In another terminal with the same PATH, run

```sh
export TEST_URL=http://127.0.0.1:4174/
node --experimental-strip-types rules.mjs
npm test
node measure.mjs
```

Both Chrome checks default to port 4173 when TEST_URL is unset. Include the trailing slash. The browser suite writes captures under review/pass2. The saved game on 4173 remains separate.

Walk past the music and video stores and turn toward either counter. Aim at the merchandise and press E. At the arcade, Space or a click starts a round and brakes once per stop. At Minuit, click the crown and pushers or use the buttons beneath the watch. Space starts and stops it. The blind challenge starts immediately. On the map, choose a destination and keep the diagram in view as you walk. Reopen the map to put it away. Tab brings back keepsakes with the note or on the phone.
