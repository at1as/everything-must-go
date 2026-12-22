// Hit the actual glass, enamel, photographs and angled directory.
// No scene internals or preseeded saves.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.env.TEST_URL || "http://127.0.0.1:4174/";
const browser = await chromium.launch({channel: "chrome"});
const p = await browser.newPage({viewport: { width: 1280, height: 800 }});
const errors = [];
p.setDefaultTimeout(4000);
p.on("pageerror", e => errors.push(e.message));
p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
p.on("request", r => { if (!r.url().startsWith(url)) errors.push(r.url()); });
const tick = async (ms = 75) => {
  for (; ms > 0; ms -= 75) await p.clock.fastForward(Math.min(ms, 75));
};
const click = async id => {
  await p.locator('[data-id="' + id + '"]:visible').first().click();
  await tick();
};
const point = async (x, y, label) => {
  await p.mouse.move(x, y);
  await tick();
  assert.match(await p.locator("#hover").innerText(), label, x + ", " + y);
};
const tap = async (x, y, label) => {
  await point(x, y, label);
  await p.mouse.click(x, y);
  await tick();
};
const key = async k => { await p.keyboard.press(k); await tick(); };
const shot = name => p.screenshot({
  path: "review/tests/" + (url.startsWith("file:") ? "offline-" : "") + name + ".jpg",
  quality: 93,
});
const apps = () => p.evaluate(() => JSON.parse(localStorage.pinWalk).apps);
const text = sel => p.locator(sel).innerText();
const cast = ["Aline","Vince","Kim","Marcel","Nadia","Rémi & Mina","Lou","Jules",
              "Paul","Luc","Sam","Diane","Sacha","Odette","Félix","Inès"];
const order = [14,15,12,13,10,11,8,9,6,7,0,1,2,3,4,5];
try {
  await p.clock.install({time:new Date("2026-12-18T18:42:00Z")});
  await p.goto(url, {timeout: 15000});
  await p.clock.pauseAt(new Date("2026-12-18T18:42:20Z"));
  await tick();
  assert(await p.locator("#walk.overview.first").isVisible());
  const guide = p.locator("#quickGuide");
  assert.match(await guide.innerText(), /WASD.*Walk.*Look around.*Shift.*Run/s);
  await click("info");
  assert.match(await text("aside.about"), /I used to live/);
  const siteLink = p.locator('aside.about a[href="https://www.jasonwillems.com/sites"]');
  assert.equal(await siteLink.getAttribute("target"), "_blank");
  assert.equal(await siteLink.getAttribute("rel"), "noopener");
  assert.match(await siteLink.innerText(), /More by Jason Willems/);
  const social = p.locator('aside.about a[href="https://x.com/jasonwillems"]');
  assert.match(await social.innerText(), /@jasonwillems/);
  assert.equal(await social.getAttribute("target"), "_blank");
  assert.equal(await social.getAttribute("rel"), "noopener");
  assert(await p.locator('aside.about a[href="https://github.com/at1as/everything-must-go"]').isVisible());
  const about = await p.locator("aside").boundingBox();
  assert(Math.abs(about.y + about.height / 2 - 400) < 1);
  await key("l");
  assert.match(await text("aside.about"), /J’habitais/);
  assert.match(await siteLink.innerText(), /Par Jason Willems/);
  assert.match(await social.getAttribute("title"), /sur X/);
  await key("l");
  await p.mouse.click(30, 370);
  await tick();
  assert(await p.locator("aside").isHidden());
  assert(await p.locator("#walk.overview.first").isVisible());
  await key("l");
  assert.match(await guide.innerText(), /Marcher.*Regarder.*Maj.*Courir/s);
  await key("l");
  // Cover the same distance in half the time. Only running for 1.6 s
  // should carry us past the first pair to the photo and watch counters.
  for (const running of [false, true]) {
    await p.keyboard.down("w");
    if (running) await p.keyboard.down("Shift");
    await tick(1600);
    assert(await guide.isHidden());
    await p.keyboard.up("Shift");
    await p.keyboard.up("w");
    assert.match(await text("#controls"), running ? /Install Camera/ : /Install Music/);
    await key("h");
    await tick(3600);
  }
  await click("next");
  await tick(3800);
  await point(384,198,/Install Video/);
  await shot("sign");
  await p.mouse.click(384,198);
  await tick(650);
  assert(await p.locator("#wake").isVisible());
  assert(await p.locator("#flyer").isVisible());
  await shot("bulbs");
  await tick(1200);
  assert.deepEqual(await apps(), [5]);
  assert(await p.locator("#wake").isHidden());
  await tap(602,439,/Open Video/);
  assert(await p.locator("aside.phone").isVisible());
  await click("close");
  await tap(306,444,/Rémi.*Mina/);
  await shot("note-video");
  await key("l");
  assert.match(await text(".print p"), /Rémi chante/);
  await click("print4");
  assert.match(await text(".print p"), /dernière toune/);
  await shot("note-nadia-fr");
  await key("Escape");
  await tap(580,205,/Désinstaller Vidéo/);
  await tick(600);
  await shot("reverse");
  await tick(1550);
  assert.deepEqual(await apps(), []);
  await tap(533,431,/Lire le mot/);
  assert.equal(await text("figcaption"), cast[5]);
  await click("close");
  await click("hall");
  for (let frame = 0; frame < 6; frame++) {
    await tick(360);
    await shot("walk-out-" + frame);
  }
  await tick(1400);
  await point(530,379,/Nadia/);
  await tick(1000);
  assert.match(await text("#detail"),/Nadia.*Québec/);
  await shot("neighbours-fr");
  await key("l");
  await tap(836,378,/Rémi.*Mina/);
  await click("close");
  await point(415,499,/Pine Video/);
  await p.mouse.click(415,499);
  await tick(2900);
  await tap(633,341,/Go inside/);
  await tick(1800);
  assert.match(await text("#controls"), /Step outside/);
  await key("b");
  await tick(1750);
  await key("Escape");
  await click("reduced");
  await click("captions");
  await click("close");
  await click("hall");
  const pictures = new Set();
  // Projected row spacing differs slightly between the left and right edges.
  for (const [k,i] of order.entries()) {
    await tap(k % 2 ? 409 : 306, 348 + Math.floor(k/2) * 23, /→/);
    assert.equal(await p.locator("#pocket .here").getAttribute("data-slot"), String(i));
    await key("p");
    assert.equal(await text("figcaption"), cast[i]);
    const print = p.locator(".print img");
    assert(await print.evaluate(async img => { await img.decode(); return img.naturalWidth > 300; }));
    pictures.add(await print.getAttribute("src"));
    const en = await text(".print p");
    await key("l");
    assert.notEqual(await text(".print p"), en);
    assert(await p.locator(".print section").evaluate(el => el.scrollHeight <= el.clientHeight &&
      el.querySelector("p").getBoundingClientRect().bottom < el.getBoundingClientRect().bottom));
    if (i === 7) {
      assert.match(await text(".print p"), /plancher/);
      await shot("above-fr");
    }
    await key("p");
    assert.equal(await text("figcaption"), cast[i ^ 1]);
    await key("Escape");
    await key("l");
    await key("e");
    await tick(325);
    assert(await p.locator("#wake").isHidden());
    if (k < 15) {
      await click("hall");
      if (k === 7) await shot("half");
      if (k === 14) await shot("one-shop");
    }
  }
  assert.equal(pictures.size,16);
  await tick(1550);
  assert.equal(await p.locator(".returns img").count(), 16);
  assert.deepEqual(await p.locator(".returns small").allTextContents(),order.map(i => cast[i]));
  await click("remove5");
  await tick(450);
  assert.deepEqual(await apps(),order.filter(i=>i!==5));
  await click("hall");
  await shot("only-video");
  await point(836,378,/Mina/);
  await key("Tab");
  await click("manage");
  assert.equal(await p.locator("aside .slots img").count(),15);
  await key("ArrowDown");
  assert.equal(await p.locator(":focus").getAttribute("data-id"), "remove14");
  await key("ArrowDown");
  assert.equal(await p.locator(":focus").getAttribute("data-id"), "remove12");
  await key("l");
  assert.equal(await p.locator(":focus").getAttribute("data-id"), "remove12");
  await shot("reopen-fr");
  await key("Enter");
  await tick(450);
  assert.deepEqual(await apps(),order.filter(i=>i!==5 && i!==12));
  await key("l");
  await key("e");
  await tick(450);
  await tap(310,445,/Sacha/);
  await click("remove12");
  await tick(450);
  assert.match(await text("#cc"),/Pine Electronics/);
  assert.deepEqual(await apps(),order.filter(i=>i!==5 && i!==12));
  assert.deepEqual(errors,[]);
  console.log("PASS clickable signs, plate and prints, both sides of eight notes, hall meetings, 16 directory stops, portraits, keyboard and single return");
} catch (e) {
  console.log(await text("body"), errors);
  await shot("hall-failure");
  throw e;
} finally {
  await browser.close();
}
