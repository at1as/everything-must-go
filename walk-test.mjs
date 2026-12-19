import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.env.TEST_URL || "http://127.0.0.1:4173/";
const chrome = await chromium.launch({ channel: "chrome", headless: true });
const page = await chrome.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e);
  console.error(e);
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("request", (r) => {
  if (!r.url().startsWith(url)) errors.push(r.url());
});
page.on("response", (r) => {
  if (r.status() === 304) console.log("Cache revalidated", r.url());
  else if (!r.ok()) errors.push(r.status() + " " + r.url());
});
const tick = async (t = 80) => {
  while (t > 0) {
    await page.clock.fastForward(Math.min(t, 75));
    t -= 75;
  }
};
const selector = (id, where = "") =>
  page.locator(where + ' [data-id="' + id + '"]:visible');
const click = async (id, where = "") => {
  await selector(id, where).first().click({ timeout: 2500 });
  await tick();
};
const key = async (k) => {
  await page.keyboard.press(k);
  await tick();
};
const state = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("pinWalk")));
const screen = async (name) => {
  await page.mouse.move(1, 1);
  await page.screenshot({ path: "review/pass3/" + name + ".jpg", quality: 86 });
};
const controls = () => page.locator("#controls").innerText();
const finishWalk = async () => {
  for (let j = 0; j < 65 && (await page.locator("#walk.moving").count()); j++)
    await tick();
  assert.equal(await page.locator("#walk.moving").count(), 0);
};
const stop = async () => {
  await finishWalk();
  await tick(1800);
};
const apps = [
  "Maps",
  "Games",
  "Camera",
  "Clock",
  "Music",
  "Video",
  "Books",
  "Email",
  "News",
  "Uber Eats",
];
const tour = [5, 4, 2, 3, 1, 0, 6, 7, 9, 8];
const chapter = async (i, app) => {
  if (i === 5) {
    if (app) await click("pick2");
    else {
      await click("nextFilm");
      await click("nextFilm");
      await click("read");
    }
  }
  if (i === 4) await click(app ? "pick2" : "track2");
  if (i === 0) {
    if (!app) await page.locator(".trips summary").click({ timeout: 2500 });
    await click("trip1");
    await click("go10");
  }
  if (i === 6) {
    if (!app) {
      await click("choice1");
      await click("nextPage");
    } else assert.match(await page.locator(".leaf").innerText(), /2 \/ 3/);
  }
  if (i === 7) {
    if (!app) {
      await click("choice1");
      await click("send");
    } else assert.match(await page.locator("aside").innerText(), /Inbox/);
  }
  if (i === 8) await click("turnPage");
  if (i === 9) {
    await click(app ? "choice1" : "choice2");
    await click("order");
  }
};
try {
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    window.channels = [];
    AudioNode.prototype.connect = function (dest, ...args) {
      if (this instanceof GainNode && dest instanceof BiquadFilterNode)
        window.channels.push(this);
      return connect.call(this, dest, ...args);
    };
  });
  await page.clock.install({ time: new Date("2026-12-18T18:42:00Z") });
  await page.goto(url);
  await page.clock.pauseAt(new Date("2026-12-18T18:42:08Z"));
  await tick();
  assert.match(await controls(), /Install Video/);
  await screen("start");
  await key("e");
  await tick(630);
  assert(await page.locator("#flyer").isVisible());
  await screen("transfer");
  await tick(1200);
  assert.deepEqual((await state()).apps, [5]);
  assert.match(await controls(), /Uninstall Video/);
  await screen("shut");
  await key("e");
  await tick(1800);
  assert.deepEqual((await state()).apps, []);
  await screen("returned");
  await click("hall");
  await finishWalk();
  await screen("all-open");
  await key("Tab");
  await screen("floorplan");
  await click("visit5", "aside");
  await finishWalk();
  const closed = [];
  for (const i of tour) {
    const label = apps[i];
    assert.match(await controls(), new RegExp("Install " + label));
    if (i >= 6) await screen("store" + i);
    await click("enter");
    await finishWalk();
    assert.match(await controls(), /Step outside/);
    await click("browse");
    await chapter(i, false);
    if (i >= 6 || i === 0) await screen("physical" + i);
    await click("close");
    await click("stepout");
    await finishWalk();
    await click("toggle");
    await stop();
    closed.push(i);
    assert.deepEqual((await state()).apps, closed);
    assert.equal(
      await page.locator("#pocket .installed").count(),
      closed.length
    );
    await click("app" + i, "#pocket");
    await chapter(i, true);
    if (i >= 6 || i === 0) await screen("digital" + i);
    await click("close");
    console.log("PASS enter, use, install, open", label);
    if (closed.length === 3) {
      await page.reload();
      await tick(180);
      assert.deepEqual((await state()).apps, closed);
      await click("hall");
      await finishWalk();
      await screen("three-closed");
      await click("visit3", "#pocket");
      await finishWalk();
    } else if (closed.length < 10) {
      await click("next");
      await finishWalk();
    }
  }
  await click("hall");
  await finishWalk();
  await screen("all-closed");
  const gains = await page.evaluate(() =>
    window.channels.map((g) => g.gain.value)
  );
  assert.equal(gains.length, 10);
  assert(gains.every((g) => g < 0.001));
  await page.reload();
  await tick(180);
  assert.deepEqual((await state()).apps, tour);
  await key("Tab");
  await screen("complete-phone");
  await click("manage");
  await screen("manage");
  await click("remove9");
  await stop();
  assert.match(await controls(), /Install Uber Eats/);
  await screen("returned-diner");
  await click("enter");
  await finishWalk();
  await click("browse");
  assert.equal((await state()).dish, 1);
  assert.equal((await state()).delivery, 1);
  assert.equal((await state()).order, 2);
  assert.match(await page.locator("aside").innerText(), /I remember/);
  await click("close");
  await click("stepout");
  await finishWalk();
  for (const i of tour.filter((n) => n !== 9).reverse()) {
    await key("Tab");
    await click("app" + i, "aside");
    await click("remove" + i, "aside");
    await stop();
    assert(!(await state()).apps.includes(i));
    await key("b");
    await finishWalk();
    await key("e");
    assert(await page.locator("aside").isVisible());
    if (i === 6) assert.equal((await state()).page, 1);
    await click("close");
    await key("b");
    await finishWalk();
    console.log("PASS uninstall and revisit", apps[i]);
  }
  assert.deepEqual((await state()).apps, []);
  // Open the phone before the shutter finishes and reverse the same storefront.
  await click("toggle");
  await click("app5", "#pocket");
  await click("remove5", "aside");
  await stop();
  assert.deepEqual((await state()).apps, []);
  await key("Escape");
  await click("reduced");
  await click("close");
  await click("visit7", "#pocket");
  await key("e");
  await tick(320);
  assert.deepEqual((await state()).apps, [7]);
  assert(await page.locator("#flyer").isHidden());
  await key("Escape");
  await click("switch");
  await key("e");
  await key("Escape");
  await click("switch");
  assert.deepEqual((await state()).apps, [7]);
  assert.deepEqual(
    await page.evaluate(() => JSON.parse(localStorage.pin1).apps),
    []
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS mixed + full reload, silent hall, reduced motion and separate story"
  );
} catch (e) {
  console.error("Failure on", await page.locator("body").innerText());
  await screen("failure");
  throw e;
} finally {
  await chrome.close();
}
