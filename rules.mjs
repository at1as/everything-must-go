import assert from "node:assert/strict";
import {
  fresh,
  install,
  restore,
  done,
  spend,
  balance,
  shops,
} from "./data.ts";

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
assert(!install(s, 6, true));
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
  ]
);
for (let mask = 0; mask < 64; mask++) {
  const run = {
    ...fresh(),
    adult: true,
    rental: 2,
    movie: 1,
    song: 2,
    tape: 6,
    mix: 2,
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
console.log("PASS floor plan, 64 subsets, legacy save, cash reserve");
