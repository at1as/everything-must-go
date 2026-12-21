import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.env.TEST_URL || "http://127.0.0.1:4174/";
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
  p.screenshot({ path: "review/tests/language-" + name + ".jpg", quality: 84 });
const text = async (re, where = "aside") =>
  assert.match(await p.locator(where).innerText(), re);
const save = () => p.evaluate(() => localStorage.pinWalk);
const names = {
  en: [
    "Atlas Travel",
    "25¢ Arcade",
    "Minute Photo",
    "Midnight Watches",
    "Side B Records",
    "Pine Video",
    "Moon Books",
    "Post Office",
    "Evening News",
    "Rita’s Diner",
    "North Pixel Games",
    "Pine Bank",
    "Pine Electronics",
    "Maple Market",
    "Starlight Cinema",
    "Velvet Clothing",
  ],
  fr: [
    "Voyages Atlas",
    "Arcade 25¢",
    "Photo Minute",
    "Horlogerie Minuit",
    "Face B",
    "Vidéo du Pin",
    "Librairie Lune",
    "Bureau de poste",
    "Presse du soir",
    "Chez Rita",
    "Pixels Nord",
    "Caisse du Pin",
    "Électronique du Pin",
    "Marché de l’Érable",
    "Cinéma Étoile",
    "Mode Velours",
  ],
};
const apps = {
  en: ["Maps", "Games", "Camera", "Clock", "Music", "Video", "Books", "Email",
    "News", "Uber Eats", "App Store", "Mobile Banking", "Amazon", "Amazon Fresh", "Netflix", "SHEIN"],
  fr: ["Plans", "Jeux", "Appareil photo", "Horloge", "Musique", "Vidéo", "Livres",
    "Courriel", "Actualités", "Uber Eats", "App Store", "Banque mobile", "Amazon", "Amazon Fresh", "Netflix", "SHEIN"],
};
async function checkPrint(lang) {
  const labels = await p.evaluate(() => window.printed.splice(0));
  const has = (width, text) =>
    labels.some(([w, t]) => w === width && t === text);
  const plates = labels.filter(([w]) => w === 640).map(([, text]) => text);
  const closed = lang === "en" ? "CLOSED" : "FERMÉ";
  const by = lang === "en" ? "REPLACED BY" : "REMPLACÉ PAR";
  assert.equal(plates.filter((t) => t === closed).length, 16);
  for (const [i, name] of names[lang].entries()) {
    const app = apps[lang][i];
    assert(has(800, app), "Directory app " + app);
    assert.equal(plates[i * 4], closed);
    assert.deepEqual(plates.slice(i * 4 + 2, i * 4 + 4), [by, app]);
    assert(
      labels.some(([w, t]) => w === 1024 && t.endsWith("  " + name)),
      "Lit sign " + name
    );
    assert(has(660, name), "Faded sign " + name);
    assert(has(800, name), "Directory " + name);
    assert.equal(
      await p
        .locator('#pocket [data-slot="' + i + '"]')
        .getAttribute("aria-label"),
      (i === 5 ? lang === "en" ? "Go inside · " : "Entrer · "
        : lang === "en" ? "Walk to "
        : "Aller " + [
            "chez ", "à l’", "chez ", "à l’", "chez ", "chez ",
            "à la ", "au ", "à la ", "", "chez ", "à la ",
            "chez ", "au ", "au ", "chez ",
          ][i]) + name
    );
  }
  for (const [width, en, fr] of [
    [1536, "Pine Mall", "Les Galeries du Pin"],
    [800, "Pine Mall", "Les Galeries du Pin"],
    [1024, "TAPE RETURN", "CHUTE À VIDÉOS"],
    [400, "WINTER   •   1998", "HIVER   •   1998"],
    [384, "▶ PLAY", "▶ LECTURE"],
    [512, "BOX OFFICE", "BILLETTERIE"],
    [512, "WINTER   COLLECTION", "COLLECTION   D’HIVER"],
    [512, "Spruce", "Épinette"],
    [512, "HI-FI SALE", "SOLDE STÉRÉO"],
    [512, "FRESH BREAD", "PAIN FRAIS"],
    [512, "Apples  79¢/lb", "Pommes  79 ¢/lb"],
    [512, "$219.00", "219,00 $"],
    [512, "SAM’S PICK", "CHOIX DE SAM"],
    [512, "SINCE   1932", "DEPUIS   1932"],
    [1024, "STAFF PICKS", "NOS COUPS DE CŒUR"],
    [1024, "1 HOUR", "1 HEURE"],
    [1024, "FREE MAPS", "PLANS GRATUITS"],
    [512, "ORDER HERE", "COMMANDEZ ICI"],
    [512, "POSTCARDS", "CARTES POSTALES"],
    [512, "$3.75", "3,75 $"],
    [512, "> BALANCE  _", "> SOLDE  _"],
    [360, "Polar Night", "Nuit polaire"],
    [600, "Night Taxi", "Taxi de nuit"],
    [128, "Last Bus to Laval", "Dernier bus pour Laval"],
    [800, "●   YOU ARE HERE", "●   VOUS ÊTES ICI"],
  ]) {
    assert(has(width, lang === "en" ? en : fr), "Printed " + en);
    assert(!has(width, lang === "en" ? fr : en), "Stale print " + en);
  }
}
async function checkEnding(lang) {
  for (const [i, name] of names[lang].entries()) {
    const button = p.locator('aside.last [data-id="remove' + i + '"]');
    assert.equal(await button.locator("span").evaluate(el => el.firstChild.textContent), name);
    assert.equal(await button.locator("em").innerText(), apps[lang][i]);
  }
}
try {
  // Record the actual lettering painted into Three.js textures, including
  // shop signs hidden by shutters. The game exposes no test-only API.
  await p.addInitScript(() => {
    window.printed = [];
    const paint = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      window.printed.push([this.canvas.width, String(text)]);
      return paint.call(this, text, ...args);
    };
  });
  await p.clock.install({ time: new Date("2026-12-18T18:42:00Z") });
  await p.goto(url);
  await p.clock.pauseAt(new Date("2026-12-18T18:42:08Z"));
  await tick();
  await text(/PINE MALL/, ".mast span");
  for (const shortcut of ["Control+l", "Meta+n", "Alt+b"]) await key(shortcut);
  assert.equal(await p.locator("html").getAttribute("lang"), "en-CA");
  assert(await p.locator("#walk.first").isVisible(), "browser shortcuts must leave the game alone");
  // Pressing B at the entrance must not hide the HUD.
  await key("b");
  assert(await p.locator("#walk.first").isVisible());
  assert(await p.locator("aside").isHidden());
  await key("n");
  await tick(3800);
  await text(/Install Video/, "#controls");
  await checkPrint("en");
  await shot("store-en");
  await lang("fr");
  await checkPrint("fr");
  await text(/Installer Vidéo/, "#controls");
  await tick();
  await shot("fr");
  await lang("en");
  await checkPrint("en");
  await lang("fr");
  await checkPrint("fr");
  for (const [width, height] of [
    [390, 844],
    [638, 894],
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
  // Pressing E or B while a shutter is moving must not hide the HUD.
  await key("e");
  await key("b");
  assert(await p.locator("#walk").isVisible());
  assert(await p.locator("aside").isHidden());
  const installed = await save();
  await lang("en");
  await lang("fr");
  assert.equal(installed, await save());
  await tick(1500);
  await text(/Désinstaller Vidéo/, "#controls");
  // Pressing B at a closed storefront must not hide the HUD.
  await key("b");
  assert(await p.locator("#walk").isVisible());
  assert(await p.locator("aside").isHidden());
  await key("Tab");
  assert.equal(await p.locator("aside [aria-current=location]").getAttribute("aria-label"), "Ouvrir Vidéo");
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
  // Keyboard focus survives changing tapes and skips an unavailable rental.
  const focused = async id => assert.equal(await p.locator("aside :focus").getAttribute("data-id"), id);
  await key("Tab");
  await focused("prevFilm");
  await key("Tab");
  await focused("nextFilm");
  await key("Enter");
  await focused("nextFilm");
  assert(await p.locator("aside [data-id=take]").isDisabled());
  // Pressing E on an out-on-loan tape must keep the inspection panel open.
  await key("e");
  assert(await p.locator("aside.inspect").isVisible());
  await focused("nextFilm");
  await key("Tab");
  await key("Tab");
  await key("Tab");
  await focused("close");
  await key("Tab");
  await focused("prevFilm");
  await key("Enter");
  await focused("prevFilm");
  await key("Shift+Tab");
  await focused("close");
  await key("r");
  await text(/Dernier bus pour Laval/);
  await text(/Une répartitrice/);
  await lang("en");
  await text(/Last Bus to Laval/);
  await text(/A dispatcher/);
  await lang("fr");
  await click("close");
  // The current slot should offer a useful action on either side of the door.
  for (const action of ["Sortir", "Entrer"]) {
    await key("Tab");
    const current = p.locator("aside [aria-current=location]");
    assert.equal(await current.getAttribute("aria-label"), action + " · Vidéo du Pin");
    await click("visit5", "aside");
    assert.equal(await p.locator("#walk.indoors").count(), Number(action === "Entrer"));
  }
  await key("b");
  for (const [i, app] of apps.fr.entries()) {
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
      } else if (i === 11) {
        await click("ticket");
        await click("insert");
        await lang("en");
        await text(/Stamp/);
        await lang("fr");
        await click("credit");
        await text(/0,25/);
      } else if (i === 14 || i === 15) {
        await click(i === 14 ? "seat1" : "coat1");
        const selection = await save();
        await text(i === 14 ? /L’Express des neiges/ : /molleton/);
        await lang("en");
        await text(i === 14 ? /Snow Express/ : /Fleece/);
        await lang("fr");
        assert.equal(await save(), selection);
      } else {
        await click(i === 12 ? "listen1" : "crate1");
        const selected = await save();
        await text(i === 12 ? /Son panoramique/ : /Carottes glacées/);
        await lang("en");
        await text(i === 12 ? /Wide stereo/ : /Honey-glazed carrots/);
        await lang("fr");
        assert.equal(await save(), selected);
        await text(i === 12 ? /Son panoramique/ : /Carottes glacées/);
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
    if (i >= 12) {
      await p.mouse.move(1, 1);
      await tick();
      await shot("plate-" + i);
    }
    await click("app" + i, "#pocket");
    await text(new RegExp("Désinstaller " + app));
    if (i === 14 || i === 15) {
      await text(i === 14 ? /Ta place au cinéma Étoile · D7/ : /molleton/);
      await lang("en");
      await text(i === 14 ? /Your seat at Starlight · D7/ : /Fleece/);
      await lang("fr");
    }
    if (i === 12 || i === 13) {
      await text(i === 12 ? /Duo 90/ : /Carottes glacées/);
      await click(i === 12 ? "takeHome" : "deliverBag");
      await text(i === 12 ? /cuisine/ : /À ta porte/);
      await lang("en");
      await text(i === 12 ? /kitchen/ : /At your door/);
      await lang("fr");
    }
    if (i === 0) {
      await key("ArrowDown");
      assert.equal(await p.locator("aside :focus").evaluate(el => el.tagName), "SUMMARY");
      await key("Enter");
      await key("ArrowDown");
      assert.equal(await p.locator("aside :focus").getAttribute("data-id"), "trip0");
    }
    if (i === 3) {
      await key("ArrowDown");
      assert.equal(await p.locator("aside :focus").evaluate(el => el.tagName), "INPUT");
      await key(" ");
      await key("e");
      await text(/Démarrer/, "aside [data-id=push]");
      await key("Tab");
      assert.equal(await p.locator("aside :focus").getAttribute("data-id"), "alarm");
      await key("ArrowUp");
      await p.locator("input").fill("68");
      await key("Enter");
      await text(/Annuler/, "aside [data-id=alarm]");
      await lang("en");
      await lang("fr");
      assert.equal(await p.locator("input").inputValue(), "68");
      await click("alarm");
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
  await tick(1620);
  await text(/Quelle boutique ferais-tu revenir/);
  await checkEnding("fr");
  await shot("question");
  await lang("en");
  await text(/Which one/);
  await checkEnding("en");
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
  await tick(1750);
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
    "PASS signs, directory, merchandise, ending, both languages, every app, transitions, game, VHS, book, timer, reload, separate story"
  );
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(0, 600));
  await shot("failure");
  throw e;
} finally {
  await browser.close();
}
