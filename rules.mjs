import assert from "node:assert/strict";
import {fresh, install, restore, done} from "./data.ts";

for (const raw of ["", "null", "{", "{}", '{"version":99}', JSON.stringify({...fresh(),adult:true})]){
  assert.deepEqual(restore(raw),fresh());
}
const s=fresh();
assert(!install(s,4,true));
Object.assign(s,{rental:2,adult:true,favourite:2});
assert(!install(s,5,false));
assert(!install(s,0,true));
assert(install(s,5,true));
assert(!install(s,5,true));
assert(!done(s));
s.movie=1;
assert(!done(s));
assert(install(s,4,true));
assert.equal(s.song,2);
assert(done(s));
assert.deepEqual(restore(JSON.stringify(s)),s);
assert.deepEqual(s.apps,[5,4]);
assert.equal(s.rental,2);
console.log("PASS save recovery, install guards, Video first, remembered song and receipt");
