import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest instanceof AudioDestinationNode) {
        window.meter = this.context.createAnalyser();
        connect.call(this, window.meter);
      }
      return connect.call(this, dest, ...rest);
    };
  });
  await p.goto(process.env.TEST_URL || "http://127.0.0.1:4174/");
  await p.locator("#controls [data-id=wave]").waitFor({ state: "visible" });
  await p.keyboard.press("Shift");
  await p.waitForTimeout(500);
  await p.keyboard.down("w");
  const stats = await p.evaluate(async () => {
    const values = [],
      frames = [],
      wave = new Float32Array(meter.fftSize);
    const start = performance.now();
    while (performance.now() - start < 2500) {
      await new Promise(requestAnimationFrame);
      frames.push(performance.now());
      meter.getFloatTimeDomainData(wave);
      values.push(Math.max(...wave.map(Math.abs)));
    }
    return {
      fps: (1000 * (frames.length - 1)) / (frames.at(-1) - frames[0]),
      audioContext: meter.context.state,
      peak: Math.max(...values),
      samples: frames.length,
    };
  });
  console.log(stats);
  assert(stats.peak > 0 && stats.peak < 1);
  await p.keyboard.up("w");
  // A hidden tab can stop drawing frames while Web Audio keeps playing.
  const visibility = async hidden => {
    await p.evaluate(value => {
      Object.defineProperty(document, "hidden", { value, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
    await p.waitForFunction(expected => meter.context.state === expected,
      hidden ? "suspended" : "running", { timeout: 3000 });
  };
  await visibility(true);
  await visibility(false);
  await p.keyboard.press("Escape");
  await p.locator("[data-id=new]").click();
  await p.waitForTimeout(400);
  assert(await p.evaluate(() => {
    const wave = new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(wave);
    return wave.every(sample => Math.abs(sample) < 0.0001);
  }), "new game confirmation should stay quiet");
  await p.locator("[data-id=back]").click();
  await p.locator("[data-id=mute]").click();
  await p.locator("[data-id=close]").click();
  await p.waitForTimeout(500);
  const muted = await p.evaluate(() => {
    const wave = new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(wave);
    return Math.max(...wave.map(Math.abs));
  });
  console.log({ muted });
  assert(muted < 0.0001);
} finally {
  await b.close();
}
