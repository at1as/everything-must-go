# Everything Must Go

You’re standing outside a video store in Montréal. Install Video and watch the first of fourteen shops close. How much of Les Galeries du Pin belongs on your phone?

## Play

Use desktop Chrome with WebGL2. Choose **EN** or **FR** at the top of the screen, or press **L** at any time. English is the default. The browser remembers the language across both the walk and the story. Switch in place to read the signs, map, products, prices and receipts in either language. Les Galeries du Pin keeps its name, and photos you have already taken stay as you captured them.

**Pour jouer en français**, choisis **FR** en haut de l’écran. Clique sur **Installer Vidéo** pour voir la boutique fermer. Choisis **Désinstaller Vidéo** pour la rouvrir, puis **Entrer** pour parcourir les cassettes. Pour retrouver une autre boutique, ouvre **Téléphone → Désinstaller…** et choisis son appli.

Start with **Install Video**. Watch the two customers, then the play symbol on the marquee. It travels to the phone as the store goes dark and the shutter drops. The notice on each shutter tells you which app took the shop’s place. Try **Next shop** to cross the hall, or **Uninstall Video** to bring the store back. Choose **Go inside** to look around. Click a case, sleeve or counter. **Step outside** takes you back to the sign.

Choose **View mall** and click a storefront to walk there. The phone follows the same seven rows as the directory at the entrance. Press **Tab** to see every shop paired with its app. In narrow windows the small phone turns sideways, with the entrance on the right. Hover over a slot to read its destination. An outline is a shop you can walk to. A coloured square opens the app. Choose **Phone → Uninstall…** and pick any app to walk to its old address and reopen the shop. You can leave any combination of shops open.

Pause the pointer over someone to get to know them. Inside Pine Video, click Rémi or Mina to look at the movie they’re holding. Try bringing a shop back and watch for a greeting.

Down by the métro, play Sacha’s demo tape on three stereos at Pine Electronics. Your pick is waiting in Amazon. Across the hall at Maple Market, click the crates to pack a paper bag. Each combination suggests a different supper. Open Amazon Fresh to see the same bag or change what’s in it. The game remembers both choices when you return.

Laisse le pointeur sur une personne pour en apprendre un peu plus sur elle. Chez Vidéo du Pin, clique sur Rémi ou Mina pour examiner la cassette que chacun te propose. Pour changer de boutique, choisis **Voir les Galeries** et clique sur une devanture.

Près du métro, essaie les trois chaînes stéréo chez Électronique du Pin. Retrouve ton modèle préféré dans Amazon. Au Marché de l’Érable, choisis des pommes, des carottes ou des patates pour le souper. Tu retrouveras ton sac dans Amazon Fresh.

After the last shutter closes, take a moment in the empty hall. Choose one of the fourteen names to reopen just that shop. You can also stay in the empty hall. Choose **Bring a shop back** at the entrance or **View mall** to return to the question.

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
| Arrow keys, then Enter | Choose a shop or stay when the last shutter closes |
| Esc | Back or pause |

Use the menu in the top right for **Friday Night, 1998**, the original story with Jo. You have $15, a movie to rent and a bus to catch. The game sets aside $3.49 for the rental. It has a separate save. Settings include mute, captions, reduced motion, quality and sensitivity.

## Shops

| English sign | Enseigne en français | On the phone | Try this |
| --- | --- | --- | --- |
| Pine Video | Vidéo du Pin | Video | Find the one tape that’s always out |
| Side B Records | Face B | Music | Try the headphones and take a mixtape |
| Minute Photo | Photo Minute | Camera | Keep a strip, then shoot the same view after the shutters fall |
| Midnight Watches | Horlogerie Minuit | Clock | Wind the watch and stop it blind at ten seconds |
| 25¢ Arcade | Arcade 25¢ | Games | Brake a bus on ice in *Black Ice* |
| Atlas Travel | Voyages Atlas | Maps | Pick a rail ticket and follow the shortcut on the map |
| Moon Books | Librairie Lune | Books | Turn a page of *Under the City* and find your bookmark on the phone |
| Post Office | Bureau de poste | Email | Stamp a postcard and check Jo’s reply |
| Rita’s Diner | Chez Rita | Uber Eats | Try the poutine, then send Jo a meal |
| Evening News | Presse du soir | News | Compare headlines before and after closing the shops |
| North Pixel Games | Pixels Nord | App Store | Flip the PC boxes and light every window in *Polar Night* |
| Pine Bank | Caisse du Pin | Mobile Banking | Pull a ticket and stamp your passbook, then claim a bonus on the phone |
| Pine Electronics | Électronique du Pin | Amazon | Compare the sound of three stereos and take one home |
| Maple Market | Marché de l’Érable | Amazon Fresh | Fill a bag from the crates and have it delivered |

At North Pixel Games, each box opens a different puzzle. Click a window to switch it and its immediate neighbours above, below and on either side. The best move count follows you between the demo and the phone. The bank keeps a separate snow fund. Its 25¢ bonuses never touch the rental budget.

Everything happens in the game. Messages, orders, tickets, media and photographs are local simulations. No account, network service, webcam or payment is involved.

## Run locally

Use Node 22.14, npm and an installed copy of Google Chrome.

```sh
npm ci
npm run build -- --outDir dist-pass5
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort --outDir dist-pass5
```

Open [the preview](http://127.0.0.1:4174/). For development use `npm run dev -- --host 127.0.0.1`. To make a portable HTML file after building, run `node standalone.mjs dist-pass5` and open `dist-pass5/Everything-Must-Go.html` in Chrome. The browser stores progress separately for each origin. A file opened directly can have its own save.

## Test

With the preview running, set `export TEST_URL=http://127.0.0.1:4174/` and run `npm test` and `node measure.mjs`. Set `TEST_URL` to use a different preview, including the trailing slash. The browser tests use disposable profiles and write screenshots to `review/pass5/`. After exporting, run the pointer and keyboard checks against the file itself with `TEST_URL="file://$PWD/dist-pass5/Everything-Must-Go.html" node friday-test.mjs`.

## Credits

Three.js is bundled under the [MIT licence](public/THREE-LICENSE.txt). Vite, TypeScript, type declarations and Playwright are development and test tools. Drawings, texture generation, music and sounds are original to this project. Fonts come from the browser. Uber Eats, Amazon and Amazon Fresh appear as plain text in fictional apps. The game has no connection to these services.
