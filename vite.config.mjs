import { defineConfig } from "vite";

// The static build can live under any path. Only the hosted version needs
// absolute link previews. Local builds and the offline game stay portable.
export default defineConfig({
  base: "./",
  plugins: [{
    name: "pages-metadata",
    apply: "build",
    transformIndexHtml() {
      if (!process.env.PAGES_URL) return;
      const home = new URL(process.env.PAGES_URL.replace(/\/*$/, "/"));
      const image = new URL("cover.jpg", home).href;
      const alt = "Signs from Moon Books and the Post Office fly into a phone at Les Galeries du Pin.";
      return [
        { tag: "link", attrs: { rel: "canonical", href: home.href } },
        { tag: "meta", attrs: { property: "og:url", content: home.href } },
        { tag: "meta", attrs: { property: "og:image", content: image } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: alt } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ];
    },
  }],
});
