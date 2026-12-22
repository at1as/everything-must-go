import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

// The static build can live under any path. Only the hosted version needs
// absolute link previews. Local builds and the offline game stay portable.
export default defineConfig({
  base: "./",
  plugins: [{
    name: "pages-metadata",
    apply: "build",
    transformIndexHtml(html) {
      if (!process.env.PAGES_URL) return;
      const home = new URL(process.env.PAGES_URL.replace(/\/*$/, "/"));
      const image = new URL("cover.jpg", home).href;
      const alt = "Shop signs fly into the matching apps on a phone at Pine Mall.";
      const tags = [
        { tag: "link", attrs: { rel: "canonical", href: home.href } },
        { tag: "meta", attrs: { property: "og:url", content: home.href } },
        { tag: "meta", attrs: { property: "og:image", content: image } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: alt } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "meta", attrs: { name: "twitter:image", content: image } },
        { tag: "meta", attrs: { name: "twitter:image:alt", content: alt } },
      ];

      // Match the site's GA4 web stream only for its own HTTPS deployments.
      if (home.protocol === "https:" && !home.port &&
          (home.hostname === "jasonwillems.com" || home.hostname.endsWith(".jasonwillems.com"))) {
        tags.push({
          tag: "script",
          injectTo: "body",
          attrs: { "data-origin": home.origin, "data-measurement-id": "G-Q5N6H3PVG2" },
          children: readFileSync(new URL("./scripts/analytics.js", import.meta.url), "utf8"),
        });
      }
      // Keep the single-file offline build intact. On Pages, use the game's
      // actual canvas to check WebGL 2 before fetching Three.js and the mall.
      const entry = /<script type="module"[^>]* src="([^"]+)"><\/script>/;
      if (!entry.test(html)) throw new Error("Missing game module");
      const hosted = html.replace(entry, (_, src) => `<script type="module">
        const opening = document.getElementById("opening");
        let context;
        try {
          context = document.querySelector("canvas").getContext("webgl2", { antialias: true });
        } catch { /* Some browsers disable graphics entirely. */ }
        if (context) {
          const game = document.createElement("script");
          game.type = "module";
          game.src = ${JSON.stringify(src)};
          game.onerror = () => { opening.dataset.problem = "download"; };
          document.head.append(game);
        } else {
          opening.dataset.problem = "graphics";
        }
      </script>`);
      return { html: hosted, tags };
    },
  }],
});
