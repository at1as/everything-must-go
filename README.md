# Everything Must Go

**[Play in your browser](https://www.jasonwillems.com/everything-must-go/)** · [Français](README.fr.md) · [Mall directory and controls](docs/playing.md) · [How it works](docs/development.md)

**Every app you install closes a shop.** Walk through a Montréal mall on a snowy Friday night, put all sixteen shops on your phone, then decide which one you’d bring back.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="public/cover.jpg">
  <img src="docs/images/mall.gif" width="100%" alt="Shop signs fly into the matching phone slots as people leave and the lights go out at Pine Mall.">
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

- **Watch the mall change** — At the entrance, choose **Close all shops**. Follow each sign into your phone. Then pick one face to bring back, or choose **Open all shops** to watch the whole mall come back to life.
- **At your own pace** — Choose **Explore** or click a name on the directory. At the storefront, click a window to go inside or a sign to install its app. Uninstall it to bring the shop and its people back. Read the two notes across the aisle from each other. Try the post office and the bookshop first.

For a different Friday, open **☰ → Friday Night, 1998**. You have $15, a movie to rent for Jo and a bus to catch. The story uses desktop controls and has its own save.

**Your progress saves in this browser.** Refreshing keeps the shops you’ve closed and the choices you’ve made. Choose **Open all shops** to bring everyone back. Use **☰ → New game** to start the current mode from scratch.

Use **WASD** to walk and hold **Shift** to run. The **ⓘ** button tells the story behind the game. Switch between English and Canadian French with **EN / FR** or **L**. Pine Mall becomes Les Galeries du Pin, right down to the directory. Photos you already took stay as you remember them.

## About the game

Built with TypeScript, Three.js and Web Audio, with help from Codex and Astra. The mall, its regulars and the film are fictional. The apps are local simulations. Progress stays in your browser. No account, camera or payment is required.

The version hosted on jasonwillems.com uses Google Analytics to measure site visits. Local and offline builds omit the tag. The game works with Analytics blocked.

The main walk supports keyboard, mouse and touch. Tests cover desktop Chrome and emulated phones. For captions, reduced motion, sound and graphics quality, open **☰**.

[Build and test the game](docs/development.md) · [Three.js licence](public/THREE-LICENSE.txt)
