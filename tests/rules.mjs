import assert from "node:assert/strict";
import {
  fresh,
  changeHall,
  openHall,
  install,
  uninstall,
  directoryOrder,
  tour,
  walkSave,
  restore,
  done,
  spend,
  balance,
  shops,
} from "../src/data.ts";

for (const raw of [
  "",
  "null",
  "{",
  "{}",
  '{"version":99}',
  JSON.stringify({ ...fresh(), adult: true }),
]) {
  assert.deepEqual(restore(raw), fresh());
}
const s = fresh();
assert(!install(s, 4, true));
Object.assign(s, { rental: 2, adult: true, favourite: 2 });
assert(!install(s, 5, false));
assert(!install(s, shops.length, true));
assert(install(s, 5, true));
assert(!install(s, 5, true));
assert(!done(s));
s.movie = 1;
assert(!done(s));
assert(install(s, 4, true));
assert.equal(s.song, 2);
assert(done(s));
assert.deepEqual(restore(JSON.stringify(s)), s);
assert.deepEqual(s.apps, [5, 4]);
assert.equal(s.rental, 2);
console.log(
  "PASS save recovery, install guards, Video first, remembered song and receipt"
);
assert.deepEqual(
  shops.map((v) => [v.app, v.side, v.z]),
  [
    ["Maps", -1, -8],
    ["Games", 1, -8],
    ["Camera", -1, -2],
    ["Clock", 1, -2],
    ["Music", -1, 4],
    ["Video", 1, 4],
    ["Books", -1, -14],
    ["Email", 1, -14],
    ["News", -1, -20],
    ["Uber Eats", 1, -20],
    ["App Store", -1, -26],
    ["Mobile Banking", 1, -26],
    ["Amazon", -1, -32],
    ["Amazon Fresh", 1, -32],
    ["Netflix", -1, -38],
    ["SHEIN", 1, -38],
  ]
);
assert.deepEqual(
  directoryOrder.map((s) => s.i),
  [14, 15, 12, 13, 10, 11, 8, 9, 6, 7, 0, 1, 2, 3, 4, 5]
);
assert.deepEqual(
  [...tour].sort((a, b) => a - b),
  shops.map((s) => s.i)
);
assert.deepEqual(restore("{}", true), walkSave());
assert.deepEqual(
  restore(
    JSON.stringify({ ...walkSave(), book: "x", letter: -1, sent: 6, page: 54 }),
    true
  ),
  walkSave()
);
assert.deepEqual(restore(JSON.stringify(s), true), walkSave());
const priorTen = {
  ...walkSave(),
  apps: Array.from({ length: 10 }, (_, i) => i),
};
for (const key of ["stamps", "game", "stars"]) delete priorTen[key];
assert.deepEqual(restore(JSON.stringify(priorTen), true), {
  ...walkSave(),
  apps: priorTen.apps,
});
assert.equal(shops.length, 16);
assert.equal(shops[3].nameEn, "Midnight Watches");
assert.equal(shops[3].nameFr, "Horlogerie Minuit");
for (const walk of [true, false]) {
  const prior = {
    ...walkSave(), rental: walk ? -1 : 2, spent: 225, wound: true,
    page: 2, book: 1, stamps: 8, stars: 3, movie: 6, song: 1,
    apps: Array.from({ length: 12 }, (_, i) => i),
  };
  const old = { ...prior };
  for (const key of ["stereo", "homeStereo", "bag", "deliveredBag"]) delete old[key];
  const loaded = restore(JSON.stringify(old), walk);
  assert.deepEqual(loaded, prior);
  assert.deepEqual(shops.filter(({i}) => !loaded.apps.includes(i)).map(({i}) => i), [12, 13, 14, 15]);
  const fourteen = { ...prior, apps: Array.from({ length: 14 }, (_, i) => i) };
  const archived = { ...fourteen };
  for (const key of ["seat","coat","filmFrame","savedCoat"]) delete archived[key];
  assert.deepEqual(restore(JSON.stringify(archived), walk), fourteen);
  assert.deepEqual(restore(JSON.stringify({
    ...archived, seat: 3, coat: -1, filmFrame: 145, savedCoat: "1",
  }), walk), fourteen);
  assert.deepEqual(restore(JSON.stringify({
    ...prior, bag: 8, deliveredBag: -1, stereo: 3, homeStereo: "0",
  }), walk), prior);
}
for (let mask = 0; mask < 2 ** shops.length; mask++) {
  const run = {
    ...fresh(),
    adult: true,
    rental: 2,
    movie: 1,
    song: 2,
    tape: 6,
    mix: 2,
    filmFrame: mask % 145, coat: mask % 3, seat: 2, savedCoat: 1,
    stereo: 2, homeStereo: 1, bag: mask & 7, deliveredBag: 3,
  };
  const ids = shops
    .map((v) => v.i)
    .reverse()
    .filter((i) => mask & (1 << i));
  for (const i of ids) {
    assert(!install(run, i, false));
    assert(install(run, i, true));
    assert(!install(run, i, true));
  }
  const walk = { ...walkSave(), page: 2, book: 1, sent: 2, order: 0, stereo: 1, homeStereo: 0, bag: 5, deliveredBag: mask & 7 };
  for (const i of ids) assert(install(walk, i, true));
  assert.deepEqual(restore(JSON.stringify(walk), true), walk);
  assert.deepEqual(walk.apps, ids);
  for (const { i } of shops) {
    const story = restore(JSON.stringify(run));
    assert.equal(uninstall(story, i), ids.includes(i));
    assert(!uninstall(story, i));
    assert.deepEqual(story.apps, ids.filter((j) => j !== i));
    assert(install(story, i, true));
    assert.equal(story.filmFrame, mask % 145);
    assert.equal(story.coat, mask % 3);
    assert.equal(story.stereo, 2);
    assert.equal(story.bag, mask & 7);
    assert.equal(balance(story), 1151);
    assert(done(story));
    assert.deepEqual(restore(JSON.stringify(story)), story);
    const open = restore(JSON.stringify(walk), true);
    const wasInstalled = ids.includes(i);
    assert.equal(uninstall(open, i), wasInstalled);
    assert(!uninstall(open, i));
    if (i === 4) assert(!open.playing);
    assert.deepEqual(
      open.apps,
      ids.filter((j) => j !== i)
    );
    assert(install(open, i, true));
    assert.equal(open.page, 2);
    assert.equal(open.sent, 2);
    assert.equal(open.order, 0);
    assert.equal(open.bag, 5);
    assert.equal(open.stereo, 1);
    assert.deepEqual(restore(JSON.stringify(open), true), open);
  }
  assert.deepEqual(run.apps, ids);
  assert(done(run));
  assert.equal(run.song, 2);
  assert.equal(run.movie, 1);
  assert.deepEqual(restore(JSON.stringify(run)), run);
  run.movie = -1;
  assert(!done(run));
  run.movie = 0;
  run.song = -1;
  assert(!done(run));
}
for (let strips = 0; strips <= 6; strips++) {
  const run = fresh();
  for (let n = 0; n < strips; n++) spend(run, 200);
  while (spend(run, 25)) assert(balance(run) >= 349);
  assert(!spend(run, 200));
  assert.equal(balance(run), 350);
  run.rental = 0;
  assert.equal(balance(run), 1);
  assert(!spend(run, 25));
}
const legacy = { ...s };
for (const k of [
  "spent",
  "paidFrom",
  "best",
  "strip",
  "recent",
  "snap",
  "wound",
  "pocket",
])
  delete legacy[k];
assert.deepEqual(restore(JSON.stringify(legacy)), s);
console.log(
  "PASS floor plan, 65,536 subsets in each mode and all reversible transitions, legacy save, cash reserve"
);

// One transaction per hall, including the awkward case where the selected
// return was one of the player's own earlier closures.
for (const ids of [[], [5], [4, 5, 15], [15, 0, 1, 4, 3, 12], tour.slice(0,15)]) {
  const s = { ...walkSave(), coat: 2, seat: 1, filmFrame: 57, bag: 4, page: 1 };
  for (const i of ids) install(s, i, true);
  const opened = structuredClone(s);
  assert.equal(openHall(opened), ids.length > 0);
  assert.deepEqual(opened.apps, []);
  assert.equal(opened.coat, 2);
  assert.equal(opened.filmFrame, 57);
  assert(!openHall(opened));
  const original = structuredClone(s);
  assert(!changeHall(s, true));
  assert(changeHall(s, false));
  assert(!changeHall(s, false));
  assert.deepEqual(s.apps, ids.concat(directoryOrder.map(o => o.i).filter(i => !ids.includes(i))));
  assert.equal(s.playing, false);
  const loaded = restore(JSON.stringify(s), true);
  assert.deepEqual(loaded, s);
  assert(uninstall(loaded, 5));
  loaded.returned = 5;
  assert(changeHall(loaded, false));
  const replayed = restore(JSON.stringify(loaded), true);
  assert(openHall(loaded));
  assert.equal(loaded.beforeWave, null);
  assert.equal(loaded.returned, -1);
  assert.deepEqual(loaded.apps, []);
  assert(uninstall(replayed, 15));
  replayed.returned = 15;
  replayed.filmFrame++;
  assert(changeHall(replayed, true));
  assert.deepEqual(replayed, { ...original, filmFrame: 58 });
  assert(!changeHall(replayed, true));
}
assert(!changeHall({...fresh(), adult:true, rental:4}, false));
for (const bad of [[], "bad", {apps:[4,4]}, {apps:[99]}, {apps:[],song:0,playing:"yes"}]) {
  const walk = { ...walkSave(), apps:[3,1], bag:7 };
  assert.deepEqual(restore(JSON.stringify({...walk, beforeWave:bad, returned:2}),true), walk);
}
console.log("PASS reversible hall, partial layouts, replay, activity changes and undo recovery");
