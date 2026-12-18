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
    if (!r.url().startsWith("http://127.0.0.1:4173/")) errors.push(r.url());
  });
  p.on("response", (r) => {
    if (!r.ok()) errors.push(r.url());
  });
  const key = (k) => p.keyboard.press(k),
    btn = (id) => p.locator('[data-id="' + id + '"]').click({ timeout: 2500 }),
    state = () => p.evaluate(() => JSON.parse(localStorage.pin1)),
    tip = () => p.locator("footer").innerText();
  // Observe the six spatial buses without changing any game state.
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
  await p.goto("http://127.0.0.1:4173/");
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
      path: "review/" + n + ".png",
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
  await shot("note");
  await key("e");
  await shot("entrance");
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
    if (i === 5) await btn("pick1");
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
    await walk("w", 2400);
    await key("e");
    await btn("leave");
    await shot("reveal-" + Number(music) + Number(video));
    await key("Tab");
    await shot("lower");
    await key("Tab");
    await btn("end");
    await tick(960);
    const st = await state();
    assert.equal(st.movie, video ? 1 : 0);
    assert.equal(st.song, music ? 0 : 1);
    assert.equal(st.rental, 6);
    console.log("PASS", music, video);
    if (!music || !video) await btn("again");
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
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
