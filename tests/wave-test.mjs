// The full ending with actual touch events, the real PNG download and no
// test-only game hooks. Use the same checks on the file export.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
const url = process.env.TEST_URL || "http://127.0.0.1:4174/";
const root = "review/tests/" + (url.startsWith("file:") ? "offline-" : "");
const order = [14,15,12,13,10,11,8,9,6,7,0,1,2,3,4,5];
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({
  viewport: {width:390,height:844}, isMobile:true, hasTouch:true, deviceScaleFactor:2,
});
p.setDefaultTimeout(7000);
const errors = [];
p.on("pageerror", e => errors.push(String(e)));
p.on("console", m => { if (m.type()==="error") errors.push(m.text()); });
p.on("request", r => { if (!r.url().startsWith(url)) errors.push(r.url().slice(0,100)); });
const tick = async (ms=75) => {
  for (; ms>0; ms-=75) await p.clock.fastForward(Math.min(ms,75));
};
const tap = async (id) => {
  await p.locator('[data-id="' + id + '"]:visible').first().tap();
  await tick();
};
const key = async (k) => { await p.keyboard.press(k); await tick(); };
const shot = (name) => p.screenshot({path:root + name + ".jpg",scale:"css",quality:94,animations:"disabled"});
const state = () => p.evaluate(() => JSON.parse(localStorage.pinWalk));
const english = async (en) => {
  await p.locator('[data-language="' + (en ? "en":"fr") + '"]').tap();
  await tick();
};
async function inBounds() {
  const clipped = await p.locator("button:visible").evaluateAll(list => list.filter(b => {
    const r = b.getBoundingClientRect();
    return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight ||
      r.height < 33 || b.scrollWidth > b.clientWidth+1 || b.scrollHeight > b.clientHeight+1 ||
      !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }).map(b => b.outerHTML.slice(0,110)));
  assert.deepEqual(clipped, []);
}
async function postcard(name, label) {
  const before = await state();
  const waiting = p.waitForEvent("download");
  await tap("postcard");
  const download = await waiting;
  assert.match(download.suggestedFilename(),label);
  const path = root + name + ".png";
  await download.saveAs(path);
  const png = await readFile(path);
  assert.equal(png.readUInt32BE(16),1080);
  assert.equal(png.readUInt32BE(20),1350);
  // Check both hall exposures and the relit doorway in the actual export.
  const [open, shut, solo] = await p.evaluate(async src => {
    const img = new Image();
    img.src = "data:image/png;base64," + src;
    await img.decode();
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.canvas.width = 1080;
    ctx.canvas.height = 1350;
    ctx.drawImage(img,0,0);
    return [[50,130,460,270],[554,130,460,270],[360,500,350,490]].map(b => {
      const d = ctx.getImageData(...b).data;
      let red = 0;
      for (let k=0;k<d.length;k+=4) red+=d[k];
      return red/(d.length/4);
    });
  }, png.toString("base64"));
  assert(open>shut*1.65 && solo>shut*1.45, [open,shut,solo].join(","));
  assert.deepEqual(await state(),before);
  assert(await p.locator("#hint [data-id=postcard]").isVisible());
  // A booth retake must not leave its 384 × 336 crop on the live camera.
  assert(await p.evaluate(() => {
    const canvas = document.querySelector("body > canvas");
    const gl = canvas.getContext("webgl2");
    const [x,y,w,h] = gl.getParameter(gl.VIEWPORT);
    return x===0 && y===0 && w===canvas.width && h===canvas.height;
  }), "full viewport after postcard");
}
try {
  await p.clock.install({time:new Date("2026-12-18T18:42:00Z")});
  await p.goto(url, {timeout:20000});
  await p.clock.pauseAt(new Date("2026-12-18T18:42:20Z"));
  await tick(225);
  assert.deepEqual(await p.evaluate(() => [innerWidth,innerHeight]), [390,844]);
  await inBounds();
  assert.match(await p.locator("#quickGuide").innerText(), /Tap a shop.*Drag to look/);
  assert(await p.locator("#quickGuide kbd").first().isHidden());
  await shot("touch-start");
  await tap("info");
  assert(await p.locator("aside.about").isVisible());
  await p.touchscreen.tap(4,410);
  await tick();
  assert(await p.locator("aside").isHidden());
  await p.locator("#walk.first [data-id=next]").waitFor({ state: "visible" });
  await tap("next");
  await tap("info");
  assert(await p.locator("aside.about").isVisible());
  await tap("close");
  await tick(3800);
  assert(await p.locator("#controls [data-id=enter]").isVisible());

  // Both recommendations must fit in portrait without first turning the camera.
  await tap("enter");
  await tick(1600);
  for (const [x, title] of [[35, "Last Bus to Laval"], [351, "Little Avalanche"]]) {
    await p.touchscreen.tap(x,395);
    await tick();
    await inBounds();
    assert.equal(await p.locator("aside.inspect strong").innerText(), title);
    await tap("read");
    assert.equal(await p.locator("aside strong").innerText(), title);
    await tap("close");
  }
  await tap("stepout");
  await tick(1600);
  // Drag across the sign without activating it. Return to the same
  // opening outside Pine Video for an actual tap on its lettering.
  // Some touch devices only report changes in absolute coordinates.
  await p.evaluate(() => {
    for (const name of ["movementX", "movementY"])
      Object.defineProperty(PointerEvent.prototype, name, { value: 0, configurable: true });
  });
  const touch = await p.context().newCDPSession(p);
  for (let j=0; j<8; j++) {
    await touch.send("Input.dispatchTouchEvent", {
      type: j ? "touchMove" : "touchStart",
      touchPoints: [{x:315-j*32,y:250}],
    });
    await tick();
  }
  await touch.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
  await touch.detach();
  await tick();
  assert.equal(await p.locator("#walk.first").count(),0);
  assert.equal(await p.locator("#pocket .installed").count(),0);
  await p.reload();
  await tick(200);
  await tap("next");
  await tick(3800);
  await p.touchscreen.tap(158,253);
  await tick(620);
  assert(await p.locator("#flyer").isVisible());
  await shot("touch-video");
  await tick(1250);
  await inBounds();
  assert.deepEqual((await state()).apps,[5]);
  await tap("print5");
  await english(false);
  await tap("print4");
  await shot("touch-note-fr");
  await tap("close");
  await tap("home");
  await inBounds();
  await shot("touch-phone-fr");
  await tap("close");
  await tap("hall");
  await tick(2750);
  await shot("touch-partial");
  await inBounds();
  await tap("wave");
  await tick(810);
  assert.deepEqual((await state()).beforeWave.apps,[5]);
  assert.equal(await p.locator("#pocket i.arriving").count(),15);
  assert.equal(await p.locator("#pocket [data-slot='5'] .arriving").count(),0);
  await tap("info");
  assert(await p.locator("aside.about").isVisible());
  await tick(1500);
  await tap("close");
  assert.equal(await p.locator("#pocket i.arriving").count(),15);
  await tap("pause");
  await tap("captions");
  await tick(1400);
  await tap("close");
  await english(true);
  await tick(850);
  assert(await p.locator("#wave").isVisible());
  await shot("touch-fold");
  await english(false);
  const pending = await p.locator("#pocket .arriving").evaluateAll(list =>
    list.map(el => +el.parentElement.dataset.slot));
  assert(pending.length>0 && pending.length<15);
  assert.deepEqual(pending, order.slice(15-pending.length,-1));
  // Stop on the full phone, before the quiet view of the empty corridor.
  // Each tap also advances the clock, so watch the tiles for the final beat.
  await tick(7400);
  for (let j = 0; j < 16 && await p.locator("#pocket i.arriving").count(); j++)
    await tick();
  assert.equal(await p.locator("#pocket i.arriving").count(),0);
  assert(await p.locator("#pocket").isVisible());
  await shot("touch-full-phone");
  await tick(525);
  assert(await p.locator("#walk.quiet").count());
  await shot("touch-empty");
  await tick(1750);
  await inBounds();
  await shot("touch-choice-fr");
  await tap("close");
  await inBounds();
  await tap("question");
  await tap("remove15");
  await tick(6550);
  assert.equal((await state()).returned,15);
  assert.equal(await p.locator("#controls .main").innerText(), "Entrer");
  assert.equal(await p.locator("#hint [data-id=openAll]").innerText(), "Tout rouvrir");
  await inBounds();
  await shot("touch-ines-fr");
  await postcard("carte-mode-velours", /Mode Velours.*fr\.png/);
  await english(true);
  await inBounds();
  await postcard("postcard-velvet", /Velvet Clothing.*en\.png/);
  await tap("enter");
  await tick(2100);
  await tap("browse");
  await tap("coat1");
  await tap("close");
  await tap("stepout");
  await tick(2200);
  await p.reload();
  await tick(1000);
  await shot("touch-ines-coat");
  assert.equal((await state()).coat,1);
  await postcard("postcard-new-coat", /Velvet Clothing/);
  await tap("hall");
  await tick(4400);
  await inBounds();
  await tap("undoWave");
  await tick(2300);
  await shot("touch-undo");
  await tick(9400);
  const restored = await state();
  assert.deepEqual(restored.apps,[5]);
  assert.equal(restored.coat,1);
  assert.equal(restored.song,-1);
  assert.equal(restored.beforeWave,null);
  assert.equal(await p.locator("#pocket .vacant").count(),15);
  await shot("touch-restored");

  // Start a second wave with a completely full hall. Exercise both halves
  // of a live resize, then reload during the transfer and reverse from disk.
  await tap("app5");
  await tap("remove5");
  await tick(5000);
  assert.deepEqual((await state()).apps,[]);
  await p.setViewportSize({width:1280,height:720});
  await tick(300);
  await key("h");
  await tick(3200);
  await shot("winter-full");
  await key("i");
  await tick(1740);
  await shot("winter-wave");
  await p.setViewportSize({width:638,height:894});
  await tick(470);
  await shot("fold-638");
  assert(await p.locator("#wave").isVisible());
  await p.setViewportSize({width:1280,height:720});
  await tick(8600);
  assert(await p.locator("#walk.quiet").count());
  await shot("winter-empty");
  await tick(1800);
  await shot("winter-question");
  await inBounds();
  await tap("remove5");
  await tick(4350);
  await shot("winter-video");
  await postcard("postcard-pine",/Pine Video/);
  await key("h"); await tick(3000);
  await shot("winter-one");
  await key("u"); await tick(10900);
  await shot("winter-restored");
  assert.deepEqual((await state()).apps,[]);
  await key("i"); await tick(1280);
  await p.reload();
  await tick(300);
  assert.equal((await state()).apps.length,16);
  await tap("openAll");
  await tick(1600);
  assert(await p.locator("#wave").isVisible());
  await tick(9300);
  assert.deepEqual((await state()).apps,[]);
  await key("Escape"); await tap("reduced"); await tap("close");
  await key("i");
  assert(await p.locator("#wave").isHidden());
  await tick(1500);
  await tap("remove14");
  await tick(400);
  assert.equal((await state()).returned,14);
  await key("u"); await tick(450);
  assert.deepEqual((await state()).apps,[]);
  assert(await p.locator("#wave").isHidden());
  await key("i"); await tick(1500);
  assert(await p.locator("aside.last").isVisible());
  await key("u"); await tick(450);
  assert(await p.locator("aside.last").isHidden());
  assert.deepEqual((await state()).apps,[]);
  assert.equal((await state()).beforeWave,null);
  await key("i"); await tick(1500);
  await tap("remove5"); await tick(450);
  assert.equal(await p.locator("#controls .main").innerText(), "Go inside");
  assert.equal(await p.locator("#hint [data-id=openAll]").innerText(), "Open all shops");
  await tap("openAll"); await tick(650);
  assert.deepEqual((await state()).apps, []);
  assert.equal((await state()).returned, -1);
  assert.equal((await state()).coat, 1);
  assert(await p.locator("#walk.overview").isVisible());
  await key("n"); await key("e"); await tick(400);
  assert.deepEqual((await state()).apps,[5]);
  await key("o"); await tick(450);
  assert.deepEqual((await state()).apps,[]);
  assert.deepEqual(errors,[]);
  console.log("PASS touch, hall, pause, slot order, live translation, resize, quiet, choice, 4 PNGs, new coat, undo, reload and reduced motion");
} catch (e) {
  await shot("wave-failure");
  console.log(await p.locator("body").innerText(),errors);
  throw e;
} finally { await browser.close(); }
