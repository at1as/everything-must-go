# Everything Must Go

You’re standing outside a video store in Montréal. Install Video and watch the shop close. How much of Les Galeries du Pin belongs on your phone?

## Play

Use desktop Chrome with WebGL2. Choose **EN** or **FR** at the top of the screen, or press **L** at any time. English is the default. The browser remembers the language across both the walk and the story. Switch in place to read the signs, map, products, prices and receipts in either language. Les Galeries du Pin keeps its name, and photos you have already taken stay as you captured them.

**Pour jouer en français**, choisis **FR** en haut de l’écran. Clique sur **Installer Vidéo** pour voir la boutique fermer. Choisis **Désinstaller Vidéo** pour la rouvrir, puis **Entrer** pour parcourir les cassettes. Pour retrouver une autre boutique, ouvre **Téléphone → Désinstaller…** et choisis son appli.

Start with **Install Video**. The sign lands on the phone, the lights go out and a shutter drops. Try **Next shop** to cross the hall, or **Uninstall Video** to bring the store back. Choose **Go inside** to look around. Click a case, sleeve or counter. **Step outside** takes you back to the sign.

The phone follows the same floor plan as the directory at the entrance. An outline is a shop you can walk to. A coloured square opens the app. Choose **Phone → Uninstall…** and pick any app to walk to its old address and reopen the shop. **View mall** takes you back to the entrance at any time. You can leave any combination of shops open.

Watch the two customers at Pine Video trade recommendations. Each of the twelve windows has a little scene. After the last shutter closes, choose a name to bring one shop back. You can also stay in the empty hall. Choose **Bring a shop back** at the entrance or **View mall** to return to the question.

Quand la dernière grille se ferme, choisis une boutique à faire revenir ou reste dans les Galeries vides. Pour retrouver la question, choisis **Voir les Galeries**.

| Key | Action |
| --- | --- |
| E | Install or uninstall at a storefront, interact inside |
| L | Switch between English and Canadian French |
| N | Walk to the next shop |
| B | Enter an open shop or step outside |
| WASD | Walk freely |
| Mouse drag or arrow keys | Look around |
| Tab | Open or lower the phone or the 1998 note |
| F / R / C | Flip a case, read the large print or revisit a carried tape |
| Esc | Back or pause |

Use the menu in the top right for **Friday Night, 1998**, the original story with Jo. You have $15, a movie to rent and a bus to catch. It has a separate save. Settings include mute, captions, reduced motion, quality and sensitivity.

## Shops

| English sign | Enseigne en français | On the phone | Try this |
| --- | --- | --- | --- |
| Pine Video | Vidéo du Pin | Video | Find the one tape that’s always out |
| Side B Records | Face B | Music | Try the headphones and take a mixtape |
| Minute Photo | Photo Minute | Camera | Keep a strip, then shoot the same view after the shutters fall |
| Midnight Electronics | Électronique Minuit | Clock | Wind the watch and stop it blind at ten seconds |
| 25¢ Arcade | Arcade 25¢ | Games | Brake a bus on ice in *Black Ice* |
| Atlas Travel | Voyages Atlas | Maps | Pick a rail ticket and follow the shortcut on the map |
| Moon Books | Librairie Lune | Books | Turn a page of *Under the City* and find your bookmark on the phone |
| Post Office | Bureau de poste | Email | Stamp a postcard and check Jo’s reply |
| Rita’s Diner | Chez Rita | Uber Eats | Try the poutine, then send Jo a meal |
| Evening News | Presse du soir | News | Compare headlines before and after closing the shops |
| North Pixel Games | Pixels Nord | App Store | Flip the PC boxes and light every window in *Polar Night* |
| Pine Bank | Caisse du Pin | Mobile Banking | Pull a ticket and stamp your passbook, then claim a bonus on the phone |

Each box opens a different puzzle. Click a window to switch it and its immediate neighbours above, below and on either side. The best move count follows you between the demo and the phone. The bank keeps a separate snow fund. Its 25¢ bonuses never touch the rental budget.

Everything happens in the game. Messages, orders, tickets, media and photographs are local simulations. No account, network service, webcam or payment is involved.

## Run locally

Use Node 22.14, npm and an installed copy of Google Chrome.

```sh
npm ci
npm run build -- --outDir dist-pass4
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort --outDir dist-pass4
```

Open [the preview](http://127.0.0.1:4174/). For development use `npm run dev -- --host 127.0.0.1`. To make a portable HTML file after building, run `node standalone.mjs dist-pass4` and open `dist-pass4/Everything-Must-Go.html` in Chrome. The browser stores progress separately for each origin. A file opened directly can have its own save.

## Test

With the preview running, set `export TEST_URL=http://127.0.0.1:4174/` and run `npm test` and `node measure.mjs`. Set `TEST_URL` to use a different preview, including the trailing slash. The browser tests use disposable profiles and write screenshots to `review/pass4/`.

## Credits

Three.js is bundled under the [MIT licence](public/THREE-LICENSE.txt). Vite, TypeScript, type declarations and Playwright are development and test tools. Drawings, texture generation, music and sounds are original to this project. Fonts come from the browser. The restaurant app is a fictional use of the name Uber Eats and has no connection to the service.
