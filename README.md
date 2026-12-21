# Everything Must Go

**[Play in your browser](https://www.jasonwillems.com/everything-must-go/)** · [Français](README.fr.md) · [Mall directory and controls](docs/playing.md) · [How it works](docs/development.md)

**Every app you install closes a shop.** Walk through a Montréal mall on a snowy Friday night, fold all sixteen shops into your phone, and decide which one you’d bring back.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="public/cover.jpg">
  <img src="docs/images/mall.gif" width="100%" alt="Shop signs fly into apps on a phone as regulars leave and the lights go out at Pine Mall.">
</picture>

I used to live above a mall. Years later, it struck me how much of the place I could fit in my pocket.

At Starlight Cinema, Félix is waiting with two tickets. Take a seat and watch a few seconds of *Snow Express*. Step outside and install Netflix. The movie picks up right where you left it. Félix is gone.

| Starlight Cinema | The same movie on your phone |
| --- | --- |
| ![Félix waiting under the lit marquee](docs/images/starlight.jpg) | ![The cinema shutter behind Snow Express playing in the app](docs/images/netflix.jpg) |

## Two ways through the mall

- **Watch it empty out** — Start at the entrance and choose **Close all shops** to follow each sign into your phone. Once the hall goes quiet, pick one shop to bring back—or choose **Open all shops** to watch the whole mall come back to life.
- **Take your time** — Choose **Explore** or click any name on the directory to go shop by shop. Click a window to step inside, or click a sign to install its app and watch the shutter drop. Uninstall an app anytime to bring the shop and its regulars back. Keep an eye out for the paired notes across the aisle from each other; the post office and the bookshop are a good place to start.

If you’d like a different kind of Friday, open **☰ → Friday Night, 1998**. You have $15, a movie to rent for Jo, and a bus to catch (this story mode uses desktop controls and keeps its own save).

Use **WASD** to walk, hold **Shift** to run, and click **ⓘ** for the story behind the game. Switch between English and Canadian French anytime with **EN / FR** or **L**—Pine Mall becomes Les Galeries du Pin right down to the signs and directory, while any photos you’ve already taken stay in the language you shot them in. Your progress saves automatically in your browser; use **Open all shops** to bring everyone back, or **☰ → New game** to reset the current mode from scratch.

## Play locally

You’ll need Node.js 22.14 or newer, npm, and a browser with WebGL2. From the repository root:

```sh
npm ci
npm start
```

Then open [localhost:4173](http://localhost:4173/). If you want a copy you can take offline, run `npm run offline` and open `dist/Everything-Must-Go.html` in Chrome—everything (code, artwork, and audio) is bundled into that single file.

## About

Built with TypeScript, Three.js, and Web Audio, with help from Codex and Astra. The mall, its regulars, and the short film are fictional, and every phone app is a local simulation—no accounts, camera access, or payments involved.

The main walk works with keyboard, mouse, or touch, with options for captions, reduced motion, sound, and graphics quality inside **☰**. The version hosted on jasonwillems.com uses Google Analytics for basic visit counts; local and offline builds don’t include it, and the game runs fine with analytics blocked.

[Development and testing](docs/development.md) · [Three.js licence](public/THREE-LICENSE.txt)
