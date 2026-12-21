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
// Native resize events can arrive after the virtual clock has advanced.
// Wait for Three's canvas to adopt the new CSS size, then draw before aiming.
async function resize(width, height) {
  await p.setViewportSize({ width, height });
  await p.locator(`body > canvas[style*="width: ${width}px"][style*="height: ${height}px"]`).waitFor();
  await tick(225);
}
const hover = async (x, y) => {
  await p.locator("body > canvas:first-of-type").hover({ position: { x, y } });
  await tick(825);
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
      "review/tests/" +
      (url.startsWith("file:") ? "offline-" : "") +
      name +
      ".jpg",
    quality: 95,
  });
};
const apps = () => p.evaluate(() => JSON.parse(localStorage.pinWalk).apps);
const box = (sel) => p.locator(sel).boundingBox();
const centred = ({ x, width }) => x + width / 2;
const order = [14, 15, 12, 13, 10, 11, 8, 9, 6, 7, 0, 1, 2, 3, 4, 5];
async function checkPanel(ending = false) {
  const selector = ending ? ".returns button" : "aside .slots button";
  const ids = await p.locator(selector).evaluateAll(list =>
    list.map(b => Number(b.dataset.slot ?? b.dataset.id.slice(6)))
  );
  assert.deepEqual(ids, order);
  const clipped = await p.locator("aside button").evaluateAll(list => {
    const panel = document.querySelector("aside").getBoundingClientRect();
    return list.filter(b => {
      const r = b.getBoundingClientRect();
      return r.top < Math.max(0, panel.top) || r.bottom > Math.min(innerHeight, panel.bottom) ||
        r.left < Math.max(0, panel.left) || r.right > Math.min(innerWidth, panel.right) ||
        b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 ||
        !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }).map(b => b.dataset.id);
  });
  assert.deepEqual(clipped, []);
}
async function checkControls() {
  assert.equal(await p.locator("#pocket [data-slot]").count(), 16);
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
  await press("n");
  await tick(2800);
  for (const [width, height, horizontal] of [
    [638, 894, true],
    [752, 894, true],
    [1001, 894, true],
    [1024, 768, true],
    [1280, 720, false],
    [1680, 900, false],
  ]) {
    await resize(width, height);
    for (const lang of ["en", "fr"]) {
      await checkControls();
      await shot("opening-" + width + "-" + lang);
      const phone = await box("#pocket");
      if (horizontal) {
        assert(phone.width > phone.height && phone.y > height * 0.68);
        assert(Math.abs(centred(phone) - width / 2) < 2);
      } else {
        assert(phone.height > phone.width && phone.x > width * 0.83);
      }
      await press("Tab");
      await checkPanel();
      await press("Tab");
      await press("l");
    }
  }
  await resize(638, 894);
  await press("l");
  await hover(353, 425);
  assert.match(await p.locator("#detail").innerText(), /Mina.*vendredis/);
  const observation = await box("#detail"), phone = await box("#pocket");
  assert(observation.y > phone.y + phone.height + 4);
  await p.screenshot({path: "review/tests/" + (url.startsWith("file:") ? "offline-" : "") + "mina-638-fr.jpg", quality: 95});
  await press("l");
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
  await resize(1280, 720);
  // Mina's copy, not the first tape on the shelf.
  await hover(1075, 373);
  assert.match(await p.locator("#detail").innerText(), /Mina/);
  await p.mouse.click(1075, 373);
  await tick();
  await press("r");
  assert.match(await p.locator("aside").innerText(), /Petite avalanche/);
  await press("l");
  assert.match(await p.locator("aside").innerText(), /Little Avalanche/);
  // After taking Mina’s recommendation, checkout has to work even when
  // the till is off the edge of the screen. No need to aim at a register.
  await click("take");
  assert.match(await p.locator("#hint").innerText(), /Little Avalanche/);
  assert.match(await p.locator("#controls").innerText(), /Checkout/);
  await press("e");
  await click("scan");
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.pinWalk).movie), 4);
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
  await resize(638, 894);
  await press("l");
  for (const [i, x] of [[12, 481], [13, 148]]) {
    await click("visit" + i);
    await hover(i === 12 ? 265 : 374, 425);
    assert.match(await p.locator("#detail").innerText(), i === 12 ? /Sacha.*sœur/ : /Odette.*McIntosh/);
    await press("b");
    await tick(300);
    await shot("counter-638-fr-" + i);
    await p.mouse.click(x, 390);
    await tick();
    const save = await p.evaluate(() => JSON.parse(localStorage.pinWalk));
    if (i === 12) {
      assert.equal(save.stereo, 2);
      assert.match(await p.locator("#cc").innerText(), /Sacha/);
      assert.equal(await p.locator(".levels i").first().evaluate(el => getComputedStyle(el).animationName), "none");
    } else {
      assert.equal(save.bag, 1);
      assert.match(await p.locator("#cc").innerText(), /Froissement/);
    }
    await click("close");
    await press("b");
  }
  for (const i of [14, 15]) {
    await click("visit" + i);
    await press("b");
    await tick(300);
    await shot("counter-638-fr-" + i);
    assert.equal(await p.locator("#hover").innerText(), "");
    await hover(200,36);
    assert.equal(await p.locator("#hover").innerText(), "", "empty ceiling");
    await p.mouse.click(200,36);
    await tick();
    assert(await p.locator("aside").isHidden());
    await hover(i === 14 ? 319 : 480, 390);
    const label = await box("#hover");
    assert(label.y >= 76);
    await p.mouse.click(i === 14 ? 319 : 480,390);
    await tick();
    if (i === 14) {
      await click("seat0");
      assert.match(await p.locator(".stub").innerText(), /D6/);
      await click("filmPlay");
      await tick(1860);
      await press("l");
      assert.match(await p.locator("aside").innerText(), /Snow Express/);
      await tick(800);
      await press("l");
      await click("filmPlay");
      const film = await p.evaluate(() => JSON.parse(localStorage.pinWalk));
      assert(film.filmFrame > 24 && film.filmFrame < 47);
      assert.equal(film.seat, 0);
    } else {
      const coat = await p.evaluate(() => JSON.parse(localStorage.pinWalk).coat);
      assert.equal(coat, 2);
      assert.match(await p.locator(".tailor").innerText(), /Matelassé/);
      await click("coat1");
      assert.match(await p.locator(".tailor").innerText(), /molleton/);
    }
    await shot("activity-638-fr-" + i);
    await click("close");
    await press("b");
  }
  for (let i = 0; i < 16; i++) {
    if (i !== 14) await click("visit" + i);
    await checkControls();
    if (i >= 10) await shot("narrow-store" + i);
    await press("e");
    if (i === 12 || i === 13) assert.match(await p.locator("#controls").innerText(), /Installation d’Amazon/);
    await tick(325);
    assert(await p.locator("#flyer").isHidden());
    await checkControls();
    assert.equal((await apps()).length, i + 1);
    if (i === 11) {
      // Simulate a completed twelve-shop walk from before this extension.
      const legacy = await p.evaluate(() => {
        const old = JSON.parse(localStorage.pinWalk);
        for (const k of ["stereo", "homeStereo", "bag", "deliveredBag"]) delete old[k];
        old.stamps = 7;
        old.page = 2;
        old.song = 0;
        old.movie = 2;
        old.wound = true;
        localStorage.pinWalk = JSON.stringify(old);
        return old;
      });
      await p.reload();
      await tick(350);
      assert.deepEqual(await apps(), legacy.apps);
      assert.equal(await p.locator("#pocket .vacant").count(), 4);
      assert.match(await p.locator("#controls").innerText(), /Installer Amazon Fresh/);
      await press("Tab");
      await checkPanel();
      await shot("legacy-phone");
      await press("Tab");
    }
    if (i === 13) {
      const legacy = await p.evaluate(() => {
        const old = JSON.parse(localStorage.pinWalk);
        for (const k of ["seat", "coat", "savedCoat", "filmFrame"]) delete old[k];
        localStorage.pinWalk = JSON.stringify(old);
        return old;
      });
      await p.reload();
      await tick(350);
      assert.deepEqual(await apps(), legacy.apps);
      assert.equal(await p.locator("#pocket .vacant").count(), 2);
      assert.match(await p.locator("#controls").innerText(), /Installer Netflix/);
    }
    if (i === 12) {
      const restored = await p.evaluate(() => JSON.parse(localStorage.pinWalk));
      assert.equal(restored.stamps, 7);
      assert.equal(restored.page, 2);
      assert.equal(restored.wound, true);
      assert.equal(restored.bag, 0);
      assert.equal(restored.homeStereo, -1);
    }
  }
  await tick(500);
  assert(await p.locator("#walk.quiet").count());
  await tick(1050);
  await shot("narrow-question");
  assert.match(
    await p.locator("aside").innerText(),
    /Quelle boutique ferais-tu revenir/
  );
  for (const [width, height] of [[1280, 720], [638, 894]]) {
    await resize(width, height);
    for (const lang of ["fr", "en"]) {
      await checkPanel(true);
      await shot("decision-" + width + "-" + lang);
      await press("Tab");
      await checkPanel();
      await shot("phone-" + width + "-" + lang);
      await click("manage");
      await checkPanel();
      await click("close");
      await click("question");
      await press("l");
    }
  }
  await press("ArrowDown");
  await press("ArrowRight");
  await press("Enter");
  await tick(500);
  assert.deepEqual(
    await apps(),
    Array.from({ length: 15 }, (_, i) => i)
  );
  assert.match(
    await p.locator("#controls").innerText(),
    /Installer SHEIN/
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
  await click("close");
  // Every possible single return, using the actual question buttons.
  for (const id of order) {
    await press("e");
    await tick(1850);
    await click("remove" + id);
    await tick(375);
    assert.deepEqual((await apps()).sort((a,b) => a-b),
      Array.from({ length: 16 }, (_, i) => i).filter(i => i !== id));
    assert.equal(await p.locator("#pocket .vacant.here").count(), 1);
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS six sizes, both languages, captions in flight, queued next, exact slot, Mina’s tape, clickable hall, low quality, keyboard return, saved photo across language and reload, French observation, legacy game, counter picks, 16 slots and all 16 single returns"
  );
} catch (e) {
  await shot("friday-failure");
  console.error(await p.locator("body").innerText(), errors);
  throw e;
} finally {
  await browser.close();
}
