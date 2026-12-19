import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.env.TEST_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const p = await browser.newPage({ viewport: { width: 752, height: 894 } });
const errors = [];
p.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
p.on("request", (r) => {
  if (!r.url().startsWith(url)) errors.push(r.url());
});
p.on("response", (r) => {
  if (!r.ok() && r.status() !== 304) errors.push(r.url());
});
p.setDefaultTimeout(4000);
const tick = async (ms = 80) => {
  while (ms > 0) {
    await p.clock.fastForward(Math.min(75, ms));
    ms -= 75;
  }
};
const click = async (id, where = "") => {
  await p
    .locator(where + ' [data-id="' + id + '"]:visible')
    .first()
    .click();
  await tick();
};
const key = async (k) => {
  await p.keyboard.press(k);
  await tick();
};
const lang = async (l) => {
  await p
    .getByRole("button", {
      name: l === "fr" ? "Français" : "English",
      exact: true,
    })
    .click();
  // With the clock paused there is no animation frame to finish a translation.
  assert.equal(await p.locator("html").getAttribute("lang"), l + "-CA");
  assert.equal(
    await p.locator("[data-language=" + l + "]").getAttribute("aria-pressed"),
    "true"
  );
};
const shot = async (name) =>
  p.screenshot({ path: "review/pass4/language-" + name + ".jpg", quality: 84 });
const text = async (re, where = "aside") =>
  assert.match(await p.locator(where).innerText(), re);
const save = () => p.evaluate(() => localStorage.pinWalk);
try {
  await p.clock.install({ time: new Date("2026-12-18T18:42:00Z") });
  await p.goto(url);
  await p.clock.pauseAt(new Date("2026-12-18T18:42:08Z"));
  await tick();
  await text(/Install Video/, "#controls");
  await lang("fr");
  await text(/Installer Vidéo/, "#controls");
  await shot("fr");
  for (const [width, height] of [
    [390, 844],
    [752, 894],
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await tick();
    const top = await p.locator("#top").boundingBox(),
      brand = await p.locator(".brand").boundingBox();
    assert(
      top.x > brand.x + brand.width,
      "title and language overlap at " + width
    );
    const actions = await p.locator("#controls").boundingBox(),
      cell = await p.locator("#pocket").boundingBox();
    assert(
      actions.x >= 0 &&
        actions.x + actions.width <= width &&
        actions.y + actions.height <= height
    );
    assert(
      actions.x + actions.width <= cell.x || actions.y > cell.y + cell.height
    );
  }
  await p.setViewportSize({ width: 752, height: 894 });
  await tick();
  await click("toggle");
  await tick(440);
  const installed = await save();
  await lang("en");
  await lang("fr");
  assert.equal(installed, await save());
  await tick(1500);
  await text(/Désinstaller Vidéo/, "#controls");
  await key("Tab");
  await text(/Désinstaller/);
  await shot("phone");
  await click("manage");
  await text(/rouvrir/);
  await click("remove5", "aside");
  await tick(1850);
  await text(/Installer Vidéo/, "#controls");
  await key("Escape");
  await text(/Réduire les animations/);
  await click("reduced");
  await click("close");
  await click("enter");
  await click("browse");
  await key("r");
  await text(/Une répartitrice/);
  await lang("en");
  await text(/A dispatcher/);
  await lang("fr");
  await click("close");
  await key("b");
  for (const [i, app] of [
    "Plans",
    "Jeux",
    "Appareil photo",
    "Horloge",
    "Musique",
    "Vidéo",
    "Livres",
    "Courriel",
    "Actualités",
    "Uber Eats",
    "App Store",
    "Banque mobile",
  ].entries()) {
    await click("visit" + i, "#pocket");
    await text(new RegExp("Installer " + app), "#controls");
    if (i === 2) await shot("camera");
    if (i >= 10) {
      await click("enter");
      await click("browse");
      if (i === 10) {
        await click("turn");
        await click("demo");
        await click("pane0");
        await lang("en");
        await text(/1 move/);
        await lang("fr");
        await click("pane4");
        await click("pane8");
        await text(/rentré/);
      } else {
        await click("ticket");
        await click("insert");
        await lang("en");
        await text(/Stamp/);
        await lang("fr");
        await click("credit");
        await text(/0,25/);
      }
      await click("close");
      await key("b");
    }
    if (i === 1 || i === 6) {
      await click("enter");
      await click("browse");
      if (i === 1) {
        await click("brake");
        await lang("en");
        await text(/BRAKE/);
        await lang("fr");
        await text(/FREINER/);
        // The score is drawn with the next arcade frame.
        await tick();
        await text(/1\/4/, "output");
      } else {
        await click("choice1");
        await click("nextPage");
        await text(/boulangerie/);
        const book = await save();
        await lang("en");
        await text(/bakery/);
        await lang("fr");
        await text(/boulangerie/);
        assert.equal(await save(), book);
        await shot("book");
      }
      await click("close");
      await key("b");
    }
    await click("toggle");
    await tick(320);
    await click("app" + i, "#pocket");
    await text(new RegExp("Désinstaller " + app));
    if (i === 3) {
      await p.locator("input").fill("68");
      await lang("en");
      await lang("fr");
      assert.equal(await p.locator("input").inputValue(), "68");
    }
    if (i === 7) {
      await click("send");
      await text(/Boîte de réception/);
    }
    if (i === 9) {
      await click("order");
      await text(/Livré/);
    }
    await click("close");
  }
  await tick(720);
  await text(/Quelle boutique ferais-tu revenir/);
  await shot("question");
  await lang("en");
  await text(/Which one/);
  await lang("fr");
  await click("close");
  await text(/Tout le centre commercial/, "#hint");
  const all = await save();
  await p.reload();
  await tick(250);
  assert.equal(await p.locator("html").getAttribute("lang"), "fr-CA");
  assert.equal(await save(), all);
  await click("remove10", "aside");
  await tick(350);
  await text(/Installer App Store/, "#controls");
  await click("toggle");
  await tick(700);
  await text(/Quelle boutique/);
  await click("close");
  await key("Tab");
  await shot("closed");
  await key("Tab");
  await key("Escape");
  await click("switch");
  await text(/Je m’occupe de la pizza/);
  await shot("story");
  const note = await p.locator("aside.paper").boundingBox();
  const hint = await p.locator("#intro").boundingBox();
  const picker = await p.locator("#language").boundingBox();
  assert(note.x + note.width <= 752 && note.x >= 0);
  assert(picker.y + picker.height < hint.y);
  await key("l");
  await text(/I’ve got the pizza/);
  await key("l");
  await text(/Je m’occupe de la pizza/);
  await key("e");
  await key("Escape");
  await click("switch");
  // Reinstalling the App Store puts it last. All other saved details survive.
  const expected = JSON.parse(all);
  expected.apps = [...expected.apps.filter((i) => i !== 10), 10];
  assert.deepEqual(JSON.parse(await save()), expected);
  assert.deepEqual(errors, []);
  console.log(
    "PASS both languages, every app, transitions, game, VHS, book, timer, reload, separate story"
  );
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(0, 600));
  await shot("failure");
  throw e;
} finally {
  await browser.close();
}
