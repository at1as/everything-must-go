// Serve built files from memory. Never send test traffic to the site or Google.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { build } from "vite";

const id = "G-Q5N6H3PVG2";
const tag = "https://www.googletagmanager.com/gtag/js?id=" + id;
const project = "https://www.jasonwillems.com/everything-must-go/";
const subdomain = "https://games.jasonwillems.com/";

async function bundle(url) {
  if (url) process.env.PAGES_URL = url;
  else delete process.env.PAGES_URL;
  const { output } = await build({ logLevel: "error", build: { write: false } });
  return new Map(output.map(file => [file.fileName, file.code ?? file.source]));
}

const browser = await chromium.launch({ channel: "chrome" });
async function visit(files, url, tracked) {
  const page = await browser.newPage({ reducedMotion: "reduce", serviceWorkers: "block" });
  const external = [];
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const request = route.request().url();
    const name = request.slice(url.length) || "index.html";
    if (!request.startsWith(url) || !files.has(name)) {
      external.push(request);
      // Simulate a content blocker. The game must still work.
      return route.abort();
    }
    const contentType = name.endsWith(".js") ? "text/javascript"
      : name.endsWith(".css") ? "text/css" : "text/html; charset=utf-8";
    return route.fulfill({ body: files.get(name), contentType });
  });
  await page.goto(url);
  if (tracked) {
    const meta = selector => page.locator("meta[" + selector + "]").getAttribute("content");
    const image = new URL("cover.jpg", url).href;
    assert.equal(await meta('name="twitter:image"'), image);
    assert.equal(await meta('property="og:image"'), image);
    const alt = await meta('property="og:image:alt"');
    assert.ok(alt);
    assert.equal(await meta('name="twitter:image:alt"'), alt);
  }
  await page.locator("#controls [data-id=next]").click();
  await page.locator("#controls [data-id=enter]").click();
  await page.locator("[data-language=fr]").click();
  await page.locator("#controls [data-id=stepout]").waitFor();
  assert.deepEqual(external, tracked ? [tag] : [], url);
  const commands = await page.evaluate(() => (window.dataLayer || []).map(args => [...args]));
  assert.deepEqual(commands.map(args => args[0]), tracked ? ["js", "config"] : [], url);
  if (tracked) assert.deepEqual(commands[1], ["config", id, { page_title: "Everything Must Go" }]);
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkOpening(files, mode) {
  const page = await browser.newPage({
    viewport: { width: 375, height: 667 },
    javaScriptEnabled: mode !== "noJS",
  });
  if (mode === "noGL") {
    await page.addInitScript(() => {
      localStorage.pinLanguage = "fr";
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === "webgl2" ? null : get.call(this, type, ...args);
      };
    });
  }
  const errors = [];
  let requested = 0;
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const url = route.request().url();
    if (!url.startsWith(project)) return route.abort();
    const file = url.slice(project.length) || "index.html";
    if (file.endsWith(".js")) {
      requested++;
      return route.abort();
    }
    if (!files.has(file)) return route.abort();
    return route.fulfill({body: files.get(file), contentType: file.endsWith(".css") ? "text/css" : "text/html; charset=utf-8"});
  });
  await page.goto(project);
  const opening = page.locator("#opening");
  const text = await opening.innerText();
  assert.match(text, /Netflix/);
  assert.doesNotMatch(text, /Loading…|Chargement…/);
  assert.equal(await opening.locator("a:visible").count(), 2);
  assert.equal(requested, mode === "missing" ? 1 : 0);
  if (mode === "noGL") {
    assert.match(text, /Tout doit disparaître/);
    assert.match(text, /WebGL 2/);
    assert.match(text, /Réessayer/);
  } else if (mode === "missing") {
    assert.match(text, /downloading/);
    assert.match(text, /Try again/);
  } else {
    assert.match(text, /Enable JavaScript/);
  }
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  const site = await bundle(project);
  for (const mode of ["noGL", "missing", "noJS"]) await checkOpening(site, mode);
  console.log("PASS no WebGL, failed download and no JavaScript");
  await visit(site, project, true);
  await visit(site, "http://localhost:4173/", false);
  await visit(site, subdomain, false);
  await visit(await bundle(subdomain), subdomain, true);
  for (const url of [undefined, "http://games.jasonwillems.com/", "https://otherjasonwillems.com/"]) {
    const files = await bundle(url);
    assert.doesNotMatch(files.get("index.html"), /googletagmanager|data-measurement-id/);
    if (!url) assert.doesNotMatch(files.get("index.html"), /twitter:image|og:image/);
  }
  console.log("PASS production GA4 tag, host isolation, one config per visit and play with tracking blocked");
} finally {
  await browser.close();
}
