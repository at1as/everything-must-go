// Refresh, restart and changing modes should be three distinct actions.
// Each scenario runs in its own temporary profile with a real game page.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.env.TEST_URL || "http://127.0.0.1:4174/";
const browser = await chromium.launch({ channel: "chrome" });

async function run(access) {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 740 },
    reducedMotion: access === "blocked" ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(10000);
  const click = id => page.locator(`[data-id="${id}"]:visible`).first().click();
  const loaded = () => page.locator("#controls button:visible").first().waitFor();
  const apps = () => page.locator("#pocket .installed").evaluateAll(buttons =>
    buttons.map(b => Number(b.dataset.slot))
  );
  const reload = async () => {
    await page.reload();
    await loaded();
  };
  if (access === "blocked") {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("Storage disabled", "SecurityError"); },
      });
    });
  }
  await page.goto(url);
  await loaded();
  await click("pause");
  const message = page.locator("aside .saveNote");
  assert.match(await message.innerText(), access === "blocked" ? /unavailable/i : /refresh/i);
  if (access === "blocked") {
    assert(await page.locator("body.still").count(), "respect reduced motion on first visit");
  } else {
    await click("reduced");
  }
  await click("close");
  await page.locator('[data-language="fr"]').click();
  await click("next");
  await click("toggle");
  await page.locator("#pocket .installed").waitFor();
  assert.deepEqual(await apps(), [5]);

  if (access === "normal") {
    // Reload while the first shutter is still moving.
    await reload();
    assert.deepEqual(await apps(), [5]);
    assert.equal(await page.locator("html").getAttribute("lang"), "fr-CA");
    assert(await page.locator("body.still").count());
  } else if (access === "full") {
    // A later write may fail even though the previous layout is readable.
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key === "pinWalk") throw new DOMException("Full", "QuotaExceededError");
        original.call(this, key, value);
      };
    });
    await page.locator("#walk.changing").waitFor({ state: "detached" });
    await click("next");
    await click("toggle");
    await page.locator("#pocket .installed").nth(1).waitFor();
  }

  const expected = access === "full" ? [4, 5] : [5];
  await click("pause");
  assert.match(await message.innerText(), access === "normal" ? /séparément/ : /impossible/);
  await click("switch");
  await page.locator("aside.paper").waitFor();
  await click("close");
  await click("pause");
  await click("switch");
  await loaded();
  assert.deepEqual(await apps(), expected, "returning from the story should keep this walk");

  if (access === "normal") {
    const story = await page.evaluate(() => localStorage.pin1);
    assert(story);
    await click("pause");
    await click("new");
    await click("back");
    await click("close");
    await reload();
    assert.deepEqual(await apps(), [5], "cancel must keep the walk");
    await click("pause");
    await click("new");
    await click("reset");
    await loaded();
    await reload();
    assert.deepEqual(await apps(), []);
    assert.equal(await page.evaluate(() => localStorage.pin1), story);
    assert.equal(await page.locator("html").getAttribute("lang"), "fr-CA");
  } else {
    await reload();
    assert.deepEqual(await apps(), access === "full" ? [5] : []);
  }
  assert.deepEqual(errors, []);
  await page.context().close();
  console.log("PASS refresh and mode switching with", access, "storage");
}

async function retryGraphics() {
  const page = await browser.newPage({ viewport: { width: 375, height: 667 } });
  page.setDefaultTimeout(10000);
  // Simulate one failed context creation. A real reload must try again.
  await page.addInitScript(() => {
    if (sessionStorage.retried) return;
    sessionStorage.retried = "yes";
    localStorage.pinLanguage = "fr";
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...options) {
      return type === "webgl2" ? null : original.call(this, type, ...options);
    };
  });
  await page.goto(url);
  const opening = page.locator("#opening");
  assert.match(await opening.innerText(), /WebGL 2/);
  assert(await page.locator("#top").isHidden());
  await opening.getByRole("button", { name: "Réessayer" }).click();
  await page.locator("#controls button:visible").first().waitFor();
  assert.equal(await opening.count(), 0);
  assert.equal(await page.locator("html").getAttribute("lang"), "fr-CA");
  await page.context().close();
  console.log("PASS unavailable graphics, French recovery message and retry");
}

try {
  for (const access of ["normal", "blocked", "full"]) await run(access);
  await retryGraphics();
} finally {
  await browser.close();
}
