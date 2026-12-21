import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  });
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
    console.log(m.text().slice(0, 180));
  });
  p.on("request", (r) => {
    if (!r.url().startsWith(process.env.TEST_URL || "http://127.0.0.1:4174/"))
      errors.push(r.url());
  });
  p.on("response", (r) => {
    if (r.status() === 304) console.log("Cache revalidated", r.url());
    else if (!r.ok()) errors.push(r.status() + " " + r.url());
  });
  const key = (k) => p.keyboard.press(k),
    btn = (id) =>
      p.locator('aside [data-id="' + id + '"]').click({ timeout: 2500 }),
    state = () => p.evaluate(() => JSON.parse(localStorage.pin1)),
    tip = () => p.locator("footer").innerText();
  // Observe the sixteen spatial buses without changing any game state.
  await p.addInitScript(() => {
    window.buses = [];
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (this instanceof GainNode && dest instanceof BiquadFilterNode)
        window.buses.push(this);
      return connect.call(this, dest, ...args);
    };
  });
  await p.clock.install({ time: new Date("2026-12-18T18:42:00Z") });
  await p.goto(process.env.TEST_URL || "http://127.0.0.1:4174/");
  await p.clock.pauseAt(new Date("2026-12-18T18:42:05Z"));
  const tick = async (ms = 64) => {
    while (ms > 0) {
      let n = Math.ceil(ms / Math.ceil(ms / 64));
      await p.clock.fastForward(n);
      ms -= n;
    }
  };
  const shot = async (n) => {
    await tick();
    await p.screenshot({
      animations: "disabled",
      path: "review/tests/story/" + n + ".png",
    });
  };
  const walk = async (k, ms) => {
    await p.keyboard.down(k);
    await tick(ms);
    await p.keyboard.up(k);
    await tick();
    console.log(k, ms, await tip());
  };
  const turn = async (dx, dy = 0) => {
    if (dx)
      await walk(
        dx > 0 ? "ArrowRight" : "ArrowLeft",
        Math.round(Math.abs(dx) * 1.25)
      );
    if (dy)
      await walk(
        dy > 0 ? "ArrowDown" : "ArrowUp",
        Math.round(Math.abs(dy) * 1.25)
      );
  };
  console.log(
    b.version(),
    await p.evaluate(() => {
      let gl = document.querySelector("canvas").getContext("webgl2");
      return gl?.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL
      );
    })
  );
  await tick(240);
  await key("Escape");
  await btn("switch");
  await shot("note");
  await key("e");
  await shot("entrance");
  await walk("w", 4656);
  for (const i of [2, 3, 0, 1]) {
    if (i === 0) await walk("w", 2240);
    const side = i % 2 ? 1 : -1;
    await turn(side * 785);
    await walk("w", 1090);
    await shot("door" + i);
    await walk("w", 334);
    await shot("room" + i);
    await key("e");
    if (i === 2) {
      await btn("pose");
      await tick(4350);
      assert((await state()).strip.startsWith("data:image/jpeg"));
    }
    if (i === 3) {
      await btn("wind");
      await btn("push");
      await tick(1760);
    }
    if (i === 1) {
      await btn("brake");
      await tick(2290);
    }
    if (i === 0) {
      await p.locator(".trips summary").click({ timeout: 2500 });
      await btn("trip1");
      await btn("go4");
    }
    await shot("hand" + i);
    if (i === 3) {
      await btn("push");
      await btn("zero");
      await btn("blind");
      await p.clock.fastForward(10000);
      await btn("push");
      await tick();
      assert.match(await p.locator("output").innerText(), /10.000/);
    }
    if (i === 1) {
      await key("Space");
      await p.clock.fastForward(18000);
      await tick();
      assert((await state()).best >= 0);
    }
    await btn("close");
    await walk("s", 1424);
    await turn(-side * 785);
  }
  // Walk the extra six metres past the bank and use both new counters
  // before renting. Jo's $3.49 and the money for the bus stay untouched.
  await walk("w", 8955);
  await shot("metro");
  for (const side of [-1, 1]) {
    await turn(side * 785);
    await walk("w", 1424);
    assert.match(await tip(), side < 0 ? /Try the stereos/ : /Pack a bag/);
    await key("e");
    if (side < 0) await btn("listen1");
    else {
      await btn("crate0");
      await btn("crate2");
    }
    await btn("close");
    await walk("s", 1424);
    await turn(-side * 785);
  }
  assert.equal((await state()).stereo, 1);
  assert.equal((await state()).bag, 5);
  // Same aisle, independent of the VHS rental. Reserve a chair and fit a parka.
  await walk("w", 2240);
  for (const side of [-1,1]) {
    await turn(side * 785);
    await walk("w", 1424);
    assert.match(await tip(), side < 0 ? /cinema seat/ : /Try on a coat/);
    await key("e");
    await btn(side < 0 ? "seat1" : "coat1");
    await shot(side < 0 ? "ticket" : "coat");
    await btn("close");
    await walk("s", 1424);
    await turn(-side * 785);
  }
  assert.equal((await state()).seat, 1);
  assert.equal((await state()).coat, 1);
  await walk("s", 2240);
  await walk("s", 8955);
  const oldStrip = (await state()).strip;
  assert.equal((await state()).spent, 225);
  await walk("s", 6896);

  await walk("w", 2416);
  await turn(785);
  await walk("w", 1570);
  await shot("shelf");
  await turn(-295, -15);
  await key("e");
  await shot("front");
  await key("f");
  await tick(390);
  await shot("back");
  await key("e");
  assert.equal((await state()).carry, 0);
  await turn(163);
  await shot("sold");
  await key("e");
  assert(await p.locator("[data-id=take]").isDisabled());
  await btn("close");
  await turn(210, 187);
  await key("e");
  await shot("low");
  await btn("take");
  await turn(-78, -172);
  await turn(750, 88);
  await shot("counter");
  await key("e");
  await btn("scan");
  await shot("receipt");
  await btn("close");
  await turn(-750, -88);
  await walk("s", 1570);
  await turn(785);
  await walk("w", 2400);
  await key("e");
  await btn("leave");
  await shot("snow");
  await btn("next");
  await tick(1300);
  await shot("message");
  assert.equal((await state()).strip, oldStrip);
  assert.equal((await state()).paidFrom, 1275);
  await btn("home");
  await btn("old");
  await shot("kept");
  assert.equal(await p.locator(".strip").getAttribute("src"), oldStrip);
  await btn("close");
  // The adult can install in the new row and still needs Jo's movie and song.
  await walk("w", 15850);
  for (const i of [12, 13, 14, 15]) {
    await key("Tab");
    await btn("visit" + i);
    const offer = await p.locator("aside").innerText();
    assert.match(offer, [/Pine Electronics/, /Maple Market/, /Starlight Cinema/, /Velvet Clothing/][i-12]);
    assert(!offer.includes("undefined"));
    await btn("install");
    await tick(2100);
    const text = await p.locator("aside").innerText();
    assert.match(text, [/Wide stereo/, /Apple and potato pancakes/, /D7/, /Fleece/][i-12]);
    await btn(["takeHome","deliverBag","filmPlay","wish"][i-12]);
    await btn("remove" + i);
    await tick(1950);
    assert.deepEqual((await state()).apps, []);
    assert.equal((await state()).movie, -1);
    assert.equal((await state()).song, -1);
    assert.equal((await state()).paidFrom, 1275);
  }
  console.log("PASS all four métro counters, choices in 2026, no charges or Jo progress");
  await walk("s", 15850);
  await key("Tab");
  const station = async (adult) => {
    await turn(-785);
    await walk("w", 1550);
    await shot("station");
    await key("e");
    await btn("track1");
    await tick(600);
    await shot("listening");
    await btn(adult ? "mix" : "close");
    await walk("s", 1550);
    await turn(785);
  };
  const digital = async (i) => {
    await key("Tab");
    await btn("offers");
    await btn("offer" + i);
    const prev = (await state()).apps;
    await btn("back");
    assert.deepEqual((await state()).apps, prev);
    await btn("offer" + i);
    await btn("install");
    assert.deepEqual((await state()).apps, [...prev, i]);
    if (i === 5) {
      await tick(480);
      assert(await p.locator("#flyer").isVisible());
      await shot("story-transfer");
      await btn("pick1");
    }
    await btn("close");
  };
  for (const [music, video] of [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ]) {
    await btn("close");
    await walk("w", 2416);
    if (!music) await station(true);
    else await digital(4);
    await turn(785);
    if (video) {
      await tick(1500);
      await shot("before");
      await digital(5);
      if (music) {
        await p.reload();
        await tick();
        await btn("close");
        await walk("w", 2416);
        await turn(785);
      }
      await tick(3400);
      await shot(music ? "resume" : "after");
      const gains = await p.evaluate(() =>
        window.buses.map((g) => g.gain.value)
      );
      console.log("Spatial gains", gains);
      assert(gains[5] < 0.001 && (music ? gains[4] < 0.001 : gains[4] > 0.001));
      assert(gains.slice(0, 4).every((v) => v > 0.001));
      await walk("w", 1600);
      assert.equal(await tip(), "");
      await shot("collision");
      await walk("s", 980);
    } else {
      await walk("w", 1570);
      await turn(-295, -15);
      await key("e");
      await key("e");
      await turn(295, 15);
      await turn(750, 88);
      await key("e");
      await btn("scan");
      await btn("close");
      await turn(-750, -88);
      await walk("s", 1570);
    }
    await turn(785);
    if (music && video) {
      await key("Tab");
      await shot("near");
      await btn("close");
      for (const i of [0, 3, 1, 2]) await digital(i);
      await tick(3500);
      for (const i of [0, 1, 2, 3]) {
        await key("Tab");
        await btn("app" + i);
        if (i === 0) {
          await btn("go4");
        }
        if (i === 1) {
          await btn("brake");
          await tick(300);
          await btn("brake");
          await p.clock.fastForward(20000);
          await btn("brake");
          await tick(1980);
        }
        if (i === 2) {
          await btn("snap");
          await btn("match");
          assert((await state()).snap.length > 1000);
        }
        if (i === 3) {
          await btn("alarm");
          await btn("blind");
          await tick(200);
          await btn("push");
          await btn("zero");
        }
        await shot("app" + i);
        await btn("close");
      }
      await p.clock.fastForward(31000);
      await tick();
      assert.match(await p.locator("#alarm").innerText(), /Timer/);
      await p.reload();
      await tick();
      await btn("close");
      await key("e");
      await tick();
      const gains = await p.evaluate(() =>
        window.buses.map((g) => g.gain.value)
      );
      assert.equal(gains.length, 16);
      assert(gains.slice(0, 6).every((v) => v < 0.001));
      assert(gains.slice(6).every((v) => v > 0.001));
      await walk("a", 940);
      await walk("w", 780);
      await shot("shortcut");
      await walk("w", 735);
      await shot("passage");
      await walk("d", 940);
      await walk("w", 901);
      await turn(1570);
    }
    if (!music && video) {
      await digital(2);
      await tick(3500);
    }
    await walk("w", 2400);
    if (!music && video) await digital(1);
    await key("e");
    await btn("leave");
    assert.deepEqual(
      (await state()).apps,
      music ? (video ? [4, 5, 0, 3, 1, 2] : [4]) : video ? [5, 2, 1] : []
    );
    await shot("reveal-" + Number(music) + Number(video));
    await key("Tab");
    await tick(3500);
    await shot("entrance-" + (await state()).apps.length);
    await key("Tab");
    await btn("end");
    await tick(960);
    const st = await state();
    assert.equal(st.movie, video ? 1 : 0);
    assert.equal(st.song, music ? 0 : 1);
    assert.equal(st.rental, 6);
    console.log("PASS", music, video);
    if (!music || !video) {
      await btn("again");
      assert.equal((await state()).destination, 1);
    }
  }
  await btn("reset");
  await key("e");
  await walk("w", 2416);
  await station(false);
  assert.equal((await state()).favourite, 1);
  await turn(785);
  await walk("w", 1570);
  await turn(-295, -15);
  await key("e");
  await key("e");
  assert.equal((await state()).carry, 0);
  await turn(295, 15);
  await walk("s", 1570);
  await key("c");
  await shot("carried");
  await btn("close");
  assert.equal((await state()).carry, 0);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
