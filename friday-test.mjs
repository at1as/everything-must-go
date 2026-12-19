// Pointer, keyboard, caption and framing regressions. Also runs directly on
// the single-file export, without a dev server or a persistent user profile.
import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.env.TEST_URL || "http://127.0.0.1:4174/";
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 638, height: 894 } });
p.setDefaultTimeout(4000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
p.on("request", (r) => {
  if (!r.url().startsWith(url)) errors.push(r.url());
});
const tick = async (ms = 75) => {
  for (; ms > 0; ms -= 75) await p.clock.fastForward(Math.min(ms, 75));
};
const press = async (k) => {
  await p.keyboard.press(k);
  await tick();
};
const click = async (id) => {
  await p
    .locator('[data-id="' + id + '"]:visible')
    .first()
    .click();
  await tick();
};
const shot = async (name) => {
  await p.mouse.move(1, 1);
  await tick();
  await p.screenshot({
    path:
      "review/pass5/" +
      (url.startsWith("file:") ? "offline-" : "") +
      name +
      ".jpg",
    quality: 95,
  });
};
const apps = () => p.evaluate(() => JSON.parse(localStorage.pinWalk).apps);
const box = (sel) => p.locator(sel).boundingBox();
const centred = ({ x, width }) => x + width / 2;
async function checkControls() {
  const bad = await p
    .locator(
      "#controls button:visible,#pocket button:visible,#top button:visible"
    )
    .evaluateAll((list) =>
      list
        .filter((b) => {
          const r = b.getBoundingClientRect();
          return (
            r.left < 0 ||
            r.top < 0 ||
            r.right > innerWidth ||
            r.bottom > innerHeight ||
            b.scrollHeight > b.clientHeight + 1 ||
            !b.contains(
              document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
            )
          );
        })
        .map((b) => b.outerHTML)
    );
  assert.deepEqual(bad, []);
}
try {
  await p.clock.install({ time: new Date("2026-12-18T18:42:00Z") });
  await p.goto(url);
  await p.clock.pauseAt(new Date("2026-12-18T18:42:08Z"));
  await tick();
  for (const [width, height] of [
    [638, 894],
    [752, 894],
    [1280, 720],
    [1680, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await tick(150);
    for (const lang of ["en", "fr"]) {
      await checkControls();
      await shot("opening-" + width + "-" + lang);
      const phone = await box("#pocket");
      assert(width > 800 ? phone.x > width * 0.83 : phone.y > height * 0.68);
      await press("l");
    }
  }
  await p.setViewportSize({ width: 638, height: 894 });
  await tick(150);
  await press("Escape");
  await click("captions");
  await click("close");
  await click("toggle");
  const launch = await box("#flyer");
  assert(centred(launch) < 230 && launch.y < 270);
  await press("n");
  await press("l");
  assert((await box("#cc")).height < 60);
  assert.match(
    await p.locator("#cc").innerText(),
    /grille descend.*Vidéo du Pin/
  );
  await tick(375);
  assert.equal(await p.locator("#walk.moving").count(), 0);
  assert(await p.locator("#flyer").isVisible());
  await shot("narrow-flight");
  await tick(525);
  const slot = await box("#pocket [data-slot='5'] i");
  const end = await box("#flyer");
  assert(Math.hypot(centred(slot) - centred(end), slot.y - end.y) < 23);
  await tick(600);
  assert.equal(await p.locator("#walk.moving").count(), 1);
  await tick(1450);
  assert.match(await p.locator("#controls").innerText(), /Installer Musique/);
  await click("previous");
  await tick(1450);
  await click("toggle");
  await tick(2100);
  await shot("welcome");
  assert.deepEqual(await apps(), []);
  await click("enter");
  await tick(1550);
  await shot("narrow-inside");
  await p.setViewportSize({ width: 1280, height: 720 });
  await tick(200);
  // Mina's copy, not the first tape on the shelf.
  await p.mouse.move(1075, 373);
  await tick();
  await tick(825);
  assert.match(await p.locator("#detail").innerText(), /Mina/);
  await p.mouse.click(1075, 373);
  await tick();
  await press("r");
  assert.match(await p.locator("aside").innerText(), /Petite avalanche/);
  await press("l");
  assert.match(await p.locator("aside").innerText(), /Little Avalanche/);
  await click("close");
  await click("hall");
  await tick(4050);
  await p.mouse.move(955, 180);
  await tick();
  assert.match(await p.locator("#detail").innerText(), /Pine Video/);
  await p.mouse.click(955, 180);
  await tick(3150);
  assert.match(await p.locator("#controls").innerText(), /Install Video/);
  await press("Escape");
  await click("reduced");
  await click("low");
  await click("close");
  await p.setViewportSize({ width: 638, height: 894 });
  await tick(225);
  await press("l");
  for (let i = 0; i < 12; i++) {
    await click("visit" + i);
    await checkControls();
    if (i >= 10) await shot("narrow-store" + i);
    await press("e");
    await tick(325);
    assert(await p.locator("#flyer").isHidden());
    await checkControls();
    assert.equal((await apps()).length, i + 1);
  }
  await tick(500);
  assert(await p.locator("#walk.quiet").count());
  await tick(1050);
  await shot("narrow-question");
  assert.match(
    await p.locator("aside").innerText(),
    /Quelle boutique ferais-tu revenir/
  );
  await press("ArrowDown");
  await press("ArrowRight");
  await press("Enter");
  await tick(500);
  assert.deepEqual(
    await apps(),
    Array.from({ length: 11 }, (_, i) => i)
  );
  assert.match(
    await p.locator("#controls").innerText(),
    /Installer Banque mobile/
  );
  // A captured French frame should stay French when the live hall changes.
  await click("app2");
  await click("match");
  const photo = await p.locator("img.snap").getAttribute("src");
  assert(photo.startsWith("data:image/jpeg") && photo.length > 1000);
  await press("l");
  assert.match(await p.locator("aside").innerText(), /Shoot/);
  assert.equal(await p.locator("img.snap").getAttribute("src"), photo);
  await p.reload();
  await tick(225);
  await click("app2");
  await click("showPic");
  assert.equal(await p.locator("img.snap").getAttribute("src"), photo);
  assert.deepEqual(errors, []);
  console.log(
    "PASS four sizes, both languages, captions in flight, queued next, exact slot, Mina’s tape, clickable hall, low quality, keyboard return, saved photo across language and reload"
  );
} catch (e) {
  await shot("friday-failure");
  console.error(await p.locator("body").innerText(), errors);
  throw e;
} finally {
  await browser.close();
}
