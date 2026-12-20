import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.env.TEST_URL || "http://127.0.0.1:4174/";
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
  await page.screenshot({
    path: "review/tests/" + name + ".jpg",
    quality: 86,
    animations: "disabled",
  });
};
const controls = () => page.locator("#controls").innerText();
const finishWalk = async () => {
  for (let j = 0; j < 95 && (await page.locator("#walk.moving").count()); j++)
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
  "App Store",
  "Mobile Banking",
  "Amazon",
  "Amazon Fresh",
  "Netflix",
  "SHEIN",
];
const tour = [5, 4, 2, 3, 1, 0, 6, 7, 9, 8, 10, 11, 13, 12, 14, 15];
const chapter = async (i, app) => {
  if (i === 14) {
    if (!app) {
      await click("seat1");
      await click("filmPlay");
      await tick(4350);
      await click("filmPlay");
    }
    const { seat, filmFrame } = await state();
    assert.equal(seat, 1);
    assert(filmFrame > 43 && filmFrame < 70);
    assert.match(await page.locator("aside").innerText(), /D7/);
    assert.equal(Number(await page.locator("#screening + progress").getAttribute("value")),filmFrame);
    if (app) {
      await click("filmPlay");
      await tick(1950);
      await click("filmPlay");
      assert((await state()).filmFrame > filmFrame);
    }
  }
  if (i === 15) {
    if (!app) await click("coat2");
    assert.equal((await state()).coat, 2);
    assert.match(await page.locator(".tailor").innerText(), /Quilted/);
    if (app) {
      await click("wish");
      assert.equal((await state()).savedCoat, 2);
    }
  }
  if (i === 12) {
    if (!app) await click("listen2");
    const selected = await state();
    assert.equal(selected.stereo, 2);
    assert.match(await page.locator(".receiver b").innerText(), /Nova 120/);
    await click("playDemo");
    assert.equal(await page.locator(".playing .levels i").count(), 16);
    if (app) {
      await click("takeHome");
      assert.equal((await state()).homeStereo, 2);
      assert.match(await page.locator("aside").innerText(), /kitchen/);
    }
  }
  if (i === 13) {
    if (!app) {
      await click("crate1");
      await click("crate0");
      await click("crate2");
      await click("crate0");
    }
    assert.equal((await state()).bag, 6);
    assert.match(await page.locator(".supper").innerText(), /Carrot and potato soup/);
    if (app) {
      await click("deliverBag");
      assert.equal((await state()).deliveredBag, 6);
    }
  }
  if (i === 10) {
    await screen(app ? "app-shelf" : "box-front");
    await click("choice1");
    await click("turn");
    await screen("insert");
    await click("choice0");
    await click("demo");
    for (const n of [0, 4, 8]) await click("pane" + n);
    assert.equal((await state()).stars, 3);
    await screen("solved");
    await click("demo");
  }
  if (i === 11) {
    if (!app) {
      await click("ticket");
      await click("insert");
      await screen("teller");
    }
    await click("credit");
    assert.equal((await state()).stamps, app ? 2 : 1);
  }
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
    await click("go11");
    // Click the actual map on both sides of every row, including the old
    // bus-stop index, which now belongs to Pine Electronics.
    const canvas = page.locator("aside canvas");
    for (const [k, id] of [14,15,12,13,10,11,8,9,6,7,0,1,2,3,4,5,16].entries()) {
      await canvas.scrollIntoViewIfNeeded();
      const r = await canvas.boundingBox();
      const u = id === 16 ? 0.5 : k % 2 ? 0.84 : 0.16;
      const v = id === 16 ? 0.955 : (76 + 57 * Math.floor(k / 2)) / 640;
      await page.mouse.click(r.x + u * r.width, r.y + v * r.height);
      await tick();
      assert.match(await selector("go" + id).innerText(), /✓/);
    }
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
  assert.match(await controls(), /Close all shops/);
  await key("n");
  await finishWalk();
  assert.match(await controls(), /Install Video/);
  // Sample the teal coat between the shelf and the checkout. The frame
  // must change before the shutter reaches their shoulders, then recover.
  const crowd = async () => {
    const pixels = await page.screenshot({
      clip: { x: 492, y: 449, width: 47, height: 66 },
    });
    return page.evaluate(async (encoded) => {
      const img = new Image();
      img.src = "data:image/png;base64," + encoded;
      await img.decode();
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, 47, 66).data;
      let count = 0;
      for (let k = 0; k < data.length; k += 4)
        if (data[k + 2] > data[k] * 1.25 && data[k + 1] > data[k] * 1.25)
          count++;
      return count;
    }, pixels.toString("base64"));
  };
  await screen("start");
  // A face, a translated aside, and two different tapes. Reading is passive.
  await page.mouse.move(524, 421);
  await tick(700);
  assert.match(await page.locator("#detail").innerText(), /Rémi.*bus/);
  await key("l");
  assert.match(await page.locator("#detail").innerText(), /sa mère/);
  await page.screenshot({ path: "review/tests/remi.jpg", quality: 94 });
  await key("l");
  await page.mouse.move(660, 421);
  await tick(700);
  assert.match(await page.locator("#detail").innerText(), /Mina.*Friday/);
  await page.screenshot({ path: "review/tests/mina.jpg", quality: 94 });
  await page.mouse.move(1, 1);
  await tick();
  const before = await crowd();
  await tick(1160);
  await screen("debate");
  assert(before > 150, "teal coat pixels " + before);
  await key("e");
  await tick(445);
  await screen("empty-beat");
  assert((await crowd()) < before * 0.5);
  await tick(185);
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
  assert((await crowd()) > 150);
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
    await screen("store" + i);
    await click("enter");
    await finishWalk();
    assert.match(await controls(), /Step outside/);
    await screen("inside" + i);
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
    if (i >= 12) await screen("shutter" + i);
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
    } else if (closed.length < tour.length) {
      await click("next");
      await finishWalk();
    }
  }
  await tick(700);
  for (let j = 0; j < 70 && !(await page.locator("#walk.quiet").count()); j++)
    await tick();
  assert.equal(await page.locator("#walk.quiet").count(), 1);
  await tick(850);
  assert(!(await page.locator("aside").isVisible()));
  assert(!(await page.locator("#controls").isVisible()));
  await screen("last-light");
  await finishWalk();
  assert.match(
    await page.locator("aside").innerText(),
    /Which one would you bring back/
  );
  assert.equal(await page.locator(".returns button").count(), 16);
  await screen("question");
  await click("close");
  await screen("all-closed");
  const gains = await page.evaluate(() =>
    window.channels.map((g) => g.gain.value)
  );
  assert.equal(gains.length, 16);
  assert(gains.every((g) => g < 0.001));
  await page.reload();
  await tick(180);
  assert.deepEqual((await state()).apps, tour);
  await click("remove11", "aside");
  await finishWalk();
  await tick(870);
  await screen("return-flight");
  await tick(620);
  await screen("return-people");
  await tick(350);
  assert.equal((await state()).apps.length, 15);
  await click("enter");
  await finishWalk();
  await click("browse");
  assert.match(await page.locator("aside").innerText(), /0.50/);
  await click("close");
  await click("stepout");
  await finishWalk();
  await click("toggle");
  await tick(2500);
  await finishWalk();
  await click("close");
  await click("question");
  await click("close");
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
    if (i === 14) assert.equal((await state()).seat, 1);
    if (i === 15) assert.equal((await state()).savedCoat, 2);
    if (i === 6) assert.equal((await state()).page, 1);
    if (i === 12) {
      assert.equal((await state()).homeStereo, 2);
      assert.match(await page.locator(".receiver b").innerText(), /Nova 120/);
    }
    if (i === 13) {
      assert.equal((await state()).deliveredBag, 6);
      assert.equal(await page.locator(".sack svg").count(), 2);
    }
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
