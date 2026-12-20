# Everything Must Go

[Français](README.fr.md) · [Mall directory and controls](docs/playing.md) · [How it works](docs/development.md)

**Every app you install closes a shop.** Walk through a Montréal mall on a snowy Friday night, put all sixteen shops on your phone, then decide which one you’d bring back.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="public/cover.jpg">
  <img src="docs/images/mall.gif" width="100%" alt="Shop signs fly into the matching phone slots as people leave and the lights go out at Les Galeries du Pin.">
</picture>

I used to live above a mall. Years later, it struck me how much of the place I could fit in my pocket.

At Starlight Cinema, Félix is waiting with two tickets. Take a seat and watch a few seconds of *Snow Express*. Step outside and install Netflix. The movie picks up exactly where you left it. Félix is gone.

| Starlight Cinema | The same movie on your phone |
| --- | --- |
| ![Félix waiting under the lit marquee](docs/images/starlight.jpg) | ![The cinema shutter behind Snow Express playing in the app](docs/images/netflix.jpg) |

## Play locally

Use Node.js 22.14 or newer, npm and a browser with WebGL2. From the repository root, run

```sh
npm ci
npm start
```

Open [localhost:4173](http://localhost:4173/). To take the game with you, run `npm run offline` and open `dist/Everything-Must-Go.html` in Chrome. The single file includes the game, artwork and sound.

## Two ways through the mall

- **In a few seconds** — Choose **View mall → Install all 16 apps**. Stay in the empty hall or choose one face. When the lights come back on, save a postcard. **Undo closures** restores the shops you had open before.
- **At your own pace** — Click a window to go inside or a sign to install its app. Uninstall it to bring the shop and its people back. Read the two notes across the aisle from each other. Try the post office and the bookshop first.

For a different Friday, open **☰ → Friday Night, 1998**. You have $15, a movie to rent for Jo and a bus to catch. The story has its own save and uses desktop controls.

Switch between English and Canadian French with **EN / FR** or **L**. The signs, merchandise and notes change with you. Photos you already took stay as you remember them.

## About the game

Built with TypeScript, Three.js and Web Audio, with help from Codex and Astra. The mall, its regulars and the film are fictional. The apps are local simulations. Progress stays in your browser. No account, camera, payment or external service is required.

The main walk supports keyboard, mouse and touch. Tests cover desktop Chrome and emulated phones. For captions, reduced motion, sound and graphics quality, open **☰**.

[Build and test the game](docs/development.md) · [Three.js licence](public/THREE-LICENSE.txt)
