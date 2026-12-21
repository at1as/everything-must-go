import { createRenderer } from "./startup";
import { feature, coats, project } from "./snow";
import { photograph } from "./portraits";
import { polish } from "./polish";
import {
  winter,
  lastWindow,
  lights,
  lace,
  fascia,
  streaks,
  festoon,
  dusk,
  logotype,
  preview,
  snowPaint,
  shutter,
  closedNotice,
} from "./frontage";
import { produce, stereos } from "./market";
import { stage, doorwayMark } from "./people";
import { jackets, gameTitle } from "./nord";
import { ice, dial } from "./toys";
import * as T from "three";
import { directoryOrder, shops, films, farEnd } from "./data";
import { dollars, say, shopName, filmTitle, language } from "./language";
import {
  print,
  art,
  translatedArt,
  type Caption,
  bilingual,
  captionText,
  label,
  directory, directoryPitch,
  albums,
  covers,
} from "./art";
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(68, 1, 0.016, 60),
  renderer = createRenderer();
scene.background = new T.Color("#7893b1");
const mist = new T.FogExp2("#413954", 0.027);
const skylight = new T.HemisphereLight(0xfff3e7, 0x806b87, 1.2);
scene.fog = mist;
cam.layers.enable(1);
scene.add(cam, skylight);
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry(),
  ray = new T.Raycaster();
type Parent = T.Object3D;
type Paint = string | number | T.Texture;
const batches = new Map<Parent, T.Mesh[]>(),
  targets: T.Mesh[] = [];
function box(
  p: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: Paint,
  opacity = 1,
  move = false
) {
  const flat = d === 0,
    tex = color instanceof T.Texture;
  const m = new T.Mesh(
    flat ? plane : cube,
    tex
      ? new T.MeshBasicMaterial({ map: color })
      : new T.MeshStandardMaterial({
          color,
          transparent: opacity < 1,
          opacity,
          depthWrite: opacity === 1,
        })
  );
  m.position.set(x, y, z);
  m.scale.set(w, h, d || 1);
  p.add(m);
  if (!flat && !tex && opacity === 1 && !move) {
    if (!batches.has(p)) batches.set(p, []);
    batches.get(p)!.push(m);
  }
  return m;
}
function decal(
  p: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  tex: T.Texture
) {
  const m = box(p, x, y, z, w, h, 0, tex);
  m.material.transparent = true;
  m.material.depthWrite = false;
  m.material.side = T.DoubleSide;
  return m;
}
function group(p: Parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function target(m: T.Mesh, id: string, range = 2.5) {
  m.userData = { id, range };
  targets.push(m);
  return m;
}
// All glass fronts lie on two parallel planes. Picking the ray's
// crossing lets the player choose a storefront from the entrance or in passing.
export function storefront(x: number, y: number) {
  ray.setFromCamera(new T.Vector2(x, y), cam);
  const d = ray.ray.direction;
  const side = Math.sign(d.x);
  const distance = (side * 3 - cam.position.x) / d.x;
  if (!Number.isFinite(distance) || distance < 0) return -1;
  const height = cam.position.y + d.y * distance;
  if (height < 0 || height > 3.78) return -1;
  const z = cam.position.z + d.z * distance;
  return (
    shops.find((s) => s.side === side && Math.abs(s.z - z) < 2.94)?.i ?? -1
  );
}
export function notice(i: number, x: number, y: number) {
  if (i < 0 || places[i].progress || Math.abs(shops[i].z - cam.position.z) > 3)
    return -1;
  ray.setFromCamera(new T.Vector2(x, y), cam);
  return places[i].people.notice(ray.ray);
}
export function aim(x = 0, y = 0, precise = false) {
  ray.setFromCamera(new T.Vector2(x, y), cam);
  for (const { object: o, distance: d, point } of ray.intersectObjects(targets, false))
    if (d < o.userData.range) {
      const id = o.userData.id as string;
      if (id === "exit" || id === "map") return id;
      const i =
        shops.find((s) => s.action === id)?.i ??
        (id.startsWith("track") ? 4 : 5);
      if (
        !places[i].progress &&
        cam.position.x * shops[i].side > 2.93 &&
        Math.abs(cam.position.z - shops[i].z) < 2.6
      ) {
        // A pointer can pick one display directly. E opens the whole counter.
        if (precise && (i === 12 || i === 13 || i === 15)) {
          const local = places[i].inside.worldToLocal(point);
          if (local.y > 0.94 && local.y < (i === 15 ? 2.42 : 1.84) && Math.abs(local.x) < 1.95) {
            const slot = Math.round(local.x / 1.32) + 1;
            return id + ":" + (i === 15 ? "coat" : i === 12 ? "listen" : "crate") + slot;
          }
        }
        return id;
      }
    }
  return "";
}
const dark = "#242128",
  brass = "#ac8150",
  ivory = "#ffebc4",
  wood = "#89432d",
  red = "#842336";
const glow = art(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "white");
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
function pool(
  p: Parent,
  x: number,
  z: number,
  w: number,
  d: number,
  color: string,
  opacity: number,
  y = 0.013
) {
  const m = box(p, x, y, z, w, d, 0, glow);
  m.rotation.x = -Math.PI / 2;
  // Floor pools face straight up (+Y) and are backface-culled from below.
  m.layers.set(1);
  m.material = new T.MeshBasicMaterial({
    map: glow,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: color === "black" ? T.NormalBlending : T.AdditiveBlending,
  });
  return m;
}
function lamp(
  p: Parent,
  x: number,
  y: number,
  z: number,
  col: string,
  power: number,
  range = 7
) {
  const l = new T.PointLight(col, power, range, 1.65);
  l.position.set(x, y, z);
  p.add(l);
  return l;
}
const tile = art(512, 512, (c) => {
  c.fillStyle = "#b09980";
  c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 26000; j++) {
    c.fillStyle = ["#46302530", "#fffad93d", "#60444430"][j % 3];
    c.fillRect(Math.random() * 512, Math.random() * 512, Math.random() * 5, 3);
  }
  c.strokeStyle = "#917d68";
  c.lineWidth = 6;
  c.strokeRect(0, 0, 512, 512);
  c.strokeStyle = "#ffeabe77";
  c.lineWidth = 2;
  c.strokeRect(4, 4, 505, 505);
  for (const x of [0, 512])
    for (const y of [0, 512]) {
      c.save();
      c.translate(x, y);
      c.rotate(0.7854);
      c.fillStyle = "#854037";
      c.fillRect(-29, -29, 58, 58);
      c.fillStyle = "#d19454";
      c.fillRect(-15, -15, 30, 30);
      c.restore();
    }
});
tile.wrapS = tile.wrapT = T.RepeatWrapping;
// The ends of the floor and skylight extend just past the last storefront.
const metro = farEnd - 0.2;
const floorLength = 15 - metro, roofLength = 9 - metro;
tile.repeat.set(14, floorLength);
const floor = box(scene, 0, 0, 13 - floorLength / 2, 14, floorLength, 0, tile);
floor.rotation.x = -Math.PI / 2;
floor.material = new T.MeshStandardMaterial({ map: tile, roughness: 0.48 });
const reflect = polish(floor, renderer);
const posters: {color:T.Color}[] = [];
for (const side of [-1, 1]) {
  for (const x of [2.14, 2.36])
    box(scene, x * side, 0, 13 - floorLength / 2, x === 2.14 ? 0.22 : 0.04, 0.012, floorLength, red);
  box(scene, side * 3.5, 2, 10, 1, 4, 6, wood);
  box(scene, side * 3.4, 2, metro - 1, 1, 5.2, 2, wood);
  const printCase = group(scene, side * 2.94, 2.366, 7.81);
  printCase.scale.set(0.835, 0.835, 1);
  printCase.rotation.y = (-side * Math.PI) / 2;
  box(printCase, 0, 0, 0, 1.19, 1.65, 0.084, dark);
  box(printCase, 0, 0, 0.05, 1.14, 1.6, 0.023, brass);
  posters.push(box(printCase, 0, 0, 0.069, 1.08, 1.54, 0, winter).material);
}
box(scene, 0, 3.35, 10.7, 7, 0.3, 4.6, "#695344");
dusk.wrapT = T.RepeatWrapping;
dusk.repeat.y = roofLength / 4.2;
box(scene, 0, 4.91, 8 - roofLength / 2, 6.2, roofLength, 0, dusk).rotation.x = Math.PI / 2;
const garlands = shops.filter(s => s.side < 0).map(({ z, i }) => ({
  i, fir: decal(scene, 0, 4.01, z - 2.9, 5.94, 1.62, festoon),
}));
box(scene, 0, 3.04, 6.89, 3.06, 0.45, 0.1, brass);
const logo = box(scene, 0, 3.04, 6.95, 3.02, 0.397, 0, logotype);
for (const x of [-1.33, 1.33])
  box(scene, x, 3.97, 6.89, 0.025, 1.46, 0.025, brass);
const ivoryColor = new T.Color(ivory);
const ivoryGlow = new T.MeshBasicMaterial({ color: ivory });
const stripColor = new T.Color();
const stripSlots: { x: number; z: number; shop: number }[] = [];
for (let j = metro; j <= 7; j += 2) {
  box(scene, 0, 4.66, j, 7, 0.28, 0.16, "#635046");
  for (let x = -2; x <= 2; x++) box(scene, x, 4.81, j, 0.04, 0.08, 2, dark);
  for (const x of [-2.55, 2.55]) {
    box(scene, x, 4.42, j, 0.72, 0.19, 1.98, wood);
    const address = shops.find(s => s.side * x > 0 && j - s.z > -3 && j - s.z <= 3);
    stripSlots.push({ x, z: j, shop: address ? address.i : -1 });
  }
}
const ceilingStrips = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), stripSlots.length);
const strips = new Map<number, number[]>();
{
  const dummy = new T.Object3D();
  dummy.scale.set(0.15, 0.04, 1.85);
  stripSlots.forEach(({ x, z, shop }, idx) => {
    dummy.position.set(x, 4.31, z);
    dummy.updateMatrix();
    ceilingStrips.setMatrixAt(idx, dummy.matrix);
    ceilingStrips.setColorAt(idx, ivoryColor);
    if (shop >= 0) {
      if (!strips.has(shop)) strips.set(shop, []);
      strips.get(shop)!.push(idx);
    }
  });
  scene.add(ceilingStrips);
}
// A terrazzo flight with contrasting nosings. The posts and the rails use
// the same rise and run as the treads, including at the first and last step.
const rise = 0.18, run = 0.32, steps = 10;
const tread = (j: number) => metro - 0.4 - j * run;
for (let j = 0; j < steps; j++) {
  const y = j * rise, z = tread(j);
  box(scene, 0, y, z, 5.72, 0.21, 0.34, "#635f59");
  box(scene, 0, y + 0.1, z, 5.72, 0.034, 0.35, "#bcbab1");
  box(scene, 0, y + 0.085, z + 0.171, 5.72, 0.05, 0.025, j === 0 || j === steps - 1 ? "#ffbd4d" : "#363b42");
}
const railMetal = new T.MeshStandardMaterial({
  color: "#e6c095", metalness: 0.36, roughness: 0.28,
});
const tube = new T.CylinderGeometry(1, 1, 1, 14);
const railBars = new T.InstancedMesh(tube, railMetal, 18);
const railCaps = new T.InstancedMesh(new T.SphereGeometry(0.047, 12, 8), railMetal, 6);
{
  const dummy = new T.Object3D();
  let barIdx = 0, capIdx = 0;
  function handrail(x: number, from: number, to: number, height: number, radius: number) {
    dummy.position.set(x, height + rise * (from + to) / 2, tread((from + to) / 2));
    dummy.rotation.set(-Math.atan2(run, rise), 0, 0);
    dummy.scale.set(radius, Math.hypot(run, rise) * (to - from), radius);
    dummy.updateMatrix();
    railBars.setMatrixAt(barIdx++, dummy.matrix);
  }
  for (const x of [-2.58, 0, 2.58]) {
    const top = 1.065;
    handrail(x, 0, steps - 1, top, 0.046);
    handrail(x, 0, steps - 1, 0.59, 0.023);
    for (const j of [0, 3, 6, steps - 1]) {
      dummy.position.set(x, j * rise + (top + .1) / 2, tread(j));
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(.035, top - .1, .035);
      dummy.updateMatrix();
      railBars.setMatrixAt(barIdx++, dummy.matrix);
      box(scene, x, j * rise + .14, tread(j), .15, .05, .15, "#282f39");
      if (j === 0 || j === steps - 1) {
        dummy.position.set(x, j * rise + top, tread(j));
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        railCaps.setMatrixAt(capIdx++, dummy.matrix);
      }
    }
  }
  scene.add(railBars, railCaps);
}
box(scene, 0, 2, metro - 3.6, 7, 6, 0.2, dark);
// The bands in the glazed tile wrap around the stairwell.
const stationTiles = art(768, 384, (c) => {
  c.fillStyle = "#233144";
  c.fillRect(0, 0, 768, 384);
  for (let row = 0; row < 16; row++)
    for (let k = -1; k < 16; k++) {
      const x = k * 48 + 24 * (row % 2);
      c.fillStyle = row === 10 ? "#de852e" : row === 11 ? "#dda843" :
        ["#39546a", "#30455a", "#344d65"][(k + 3 + row * 7) % 3];
      c.fillRect(x, row * 24, 46, 22);
      c.fillStyle = "#c8f4ff29";
      c.fillRect(x, row * 24, 46, 2);
    }
});
box(scene, 0, 3.21, metro - 3.48, 5.84, 3.12, 0, stationTiles);
for (const side of [-1, 1]) {
  const stairLight = new T.Mesh(plane, ivoryGlow);
  stairLight.position.set(side * 1.45, 3.96, metro - 3.28);
  stairLight.scale.set(1.86, 0.09, 1);
  scene.add(stairLight);
  box(scene, side * 1.45, 3.99, metro - 3.39, 1.97, 0.19, 0.2, brass);
}
box(scene, 0, 4.63, metro - 1.8, 7, 0.24, 3.65, dark);
for (const side of [-1, 1]) {
  box(scene, side * 3, 2, metro - 2.75, 0.34, 5.2, 2.32, wood);
  box(scene, side * 2.81, 3.21, metro - 1.76, 3.5, 3.12, 0, stationTiles).rotation.y = -side * Math.PI / 2;
  box(scene, side * 2.83, 0.82, metro - 1.76, 0.07, 1.67, 3.5, "#344359");
  box(scene, side * 1.25, 3.98, metro, .042, 1.2, .042, "#30313a");
}
box(scene, 0, 3.05, metro, 3.58, 0.79, 0.21, "#171e2b");
box(scene, 0, 3.05, metro + 0.11, 3.47, 0.68, 0,
  translatedArt(1200, 236, c => {
    c.fillStyle = "#123b73";
    c.fillRect(0, 0, 1200, 236);
    c.fillStyle = "#fff6df";
    c.beginPath();
    c.arc(117, 118, 73, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#123b73";
    c.font = "bold 118px Arial";
    c.textAlign = "center";
    c.fillText("↑", 117, 154);
    c.fillStyle = "white";
    c.font = "bold 109px Arial";
    c.fillText(say("SUBWAY", "MÉTRO"), 508, 159);
    c.fillStyle = "#faac46";
    c.fillRect(825, 43, 6, 150);
    c.fillStyle = "#fff6df";
    c.font = "68px Arial";
    c.fillText(say("Pine", "Du Pin"), 1000, 143);
  })
);
const entry = group(scene, 0, 0, 12);
entry.rotation.y = Math.PI;
box(entry, 0, 0, -6, 30, 0.05, 12, "#d8edff");
for (const x of [-3, -1.6, 0, 1.6, 3])
  box(entry, x, 1.5, 0, 0.1, 3, 0.15, dark);
for (const x of [-0.8, 0.8]) {
  box(entry, x, 1, 0.07, 1.5, 0.09, 0.11, brass);
  target(box(entry, x, 1.4, 0, 1.72, 2.8, 0.04, "#95b6cf", 0.16), "exit", 3.6);
}
box(
  entry,
  0,
  2.53,
  0.12,
  1.35,
  0.38,
  0,
  label(bilingual("EXIT", "SORTIE"), "#147047", "white", 3.5)
);
box(entry, 0, 2.4, -5, 5, 0.25, 2, "#edfaff");
for (const x of [-2, 2]) box(entry, x, 1.12, -5, 0.09, 2.25, 0.09, dark);
box(entry, 0, 1, -5.8, 4, 2, 0.1, "#597793", 0.65);
box(entry, 0, 0.46, -5, 3, 0.1, 0.54, wood);
box(entry, 1.7, 1.8, -4.9, 0.48, 0.61, 0, label("55", "#233d83", "white", 1));
const flakes = new T.BufferGeometry(),
  snow = new Float32Array(3600);
for (let i = 0; i < snow.length; i++)
  snow[i] =
    Math.random() * (i % 3 === 0 ? 18 : i % 3 === 1 ? 7 : -10) +
    (i % 3 === 0 ? -9 : i % 3 === 2 ? -0.2 : 0);
flakes.setAttribute("position", new T.BufferAttribute(snow, 3));
entry.add(new T.Points(flakes, new T.PointsMaterial({ size: 0.033 })));
const dir = group(scene, -1.49, 1.34, 7.33);
dir.rotation.y = 0.53;
dir.scale.set(0.81, 0.87, 1);
box(dir, 0, 0, 0, 1.39, 1.71, 0.14, brass);
box(dir, 0, -1.1, -0.08, 0.22, 0.95, 0.18, dark);
const mapFace = target(
  box(dir, 0, 0, 0.075, 1.29, 1.61, 0, directory),
  "map",
  5
);
const modern = group(scene);
box(
  modern,
  6.46,
  2.49,
  4,
  2.1,
  0.16,
  0,
  label(
    bilingual("FREE RENTALS   •   TONIGHT", "LOCATION GRATUITE   •   CE SOIR"),
    ivory,
    red,
    12
  )
).rotation.y = -Math.PI / 2;
box(
  modern,
  -5.99,
  2.56,
  4,
  2.12,
  0.17,
  0,
  label(
    bilingual("30 YEARS   /   1996 – 2026", "30 ANS   /   1996 – 2026"),
    dark,
    ivory,
    11
  )
).rotation.y = Math.PI / 2;
const boot = art(100, 220, (c) => {
  c.fillStyle = "#2b2019";
  c.beginPath();
  c.roundRect(12, 7, 78, 123, 38);
  c.roundRect(16, 147, 70, 65, 18);
  c.fill();
  for (let j = 0; j < 15; j++) c.clearRect(0, j * 15, 100, 3);
  for (let j = 0; j < 1800; j++)
    c.clearRect(Math.random() * 100, Math.random() * 220, 2, 4);
});
for (let i = 0; i < 16; i++) {
  const x = 0.25 + Math.sin(i * 0.48) * 0.45 + (i % 2 ? 0.115 : -0.115),
    z = 10 - i * 0.49;
  const m = box(scene, x, 0.021, z, 0.154, 0.338, 0, boot);
  m.layers.set(1);
  m.rotation.order = "YXZ";
  m.rotation.x = -Math.PI / 2;
  m.rotation.y = (i % 2 ? -0.15 : 0.16) - 0.4 * Math.cos(i * 0.48);
  m.material.transparent = true;
  m.material.opacity = 0.77 - i * 0.036;
  pool(scene, x, z, 0.32, 0.48, "black", 0.32 - i * 0.02);
}
for (let x = -3; x <= 3; x += 0.14)
  box(scene, x, 3.187, 10.6, 0.025, 0.03, 4.4, dark);
for (const side of [-1, 1]) {
  box(scene, side * 3.55, 4.36, 9.65, 1, 1.2, 5.9, wood);
  for (let j = 0; j < 9; j++)
    box(scene, side * 2.997, j * 0.36, 10, 0.02, 0.02, 6, brass);
  box(scene, side * 2.97, 0.17, 10, 0.12, 0.34, 6, dark);
}
pool(scene, -1.49, 7.34, 2, 1.2, "black", 0.83);

const foyer = lamp(scene, 0, 3, 7.6, "#ffdda6", 4);
for (let j = metro; j < 8; j += 0.25)
  box(scene, 0, 4.865, j, 5, 0.02, 0.02, "#425569");
for (let j = -2; j < 2; j += 0.25)
  box(scene, j, 4.86, 8 - roofLength / 2, 0.02, 0.02, roofLength, "#425569");
for (let j = 0; j < 23; j++) {
  const x = j * 1.12 - 12,
    h = 4 + Math.random() * 6;
  box(entry, x, h / 2, -11, 1.14, h, 0.42, "#314259");
  for (let k = 0; k < 6; k++)
    box(
      entry,
      x,
      0.8 + k * 1.14,
      -10.76,
      0.56,
      0.59,
      0.04,
      Math.random() < 0.5 ? "#eaaf6c" : dark
    );
}
for (const x of [-2.8, 2.8]) lamp(entry, x, 2, -4, "#fff0a9", 8);
const flash = lamp(scene, 0, 1.6, 7, "#fff2bb", 0, 10);
function stock(p: Parent, x: number, y: number, z: number, n: number) {
  for (let j = 0; j < n; j++) {
    const h = 0.25 + Math.random() * 0.06;
    box(
      p,
      x + j * 0.055,
      y + h / 2,
      z,
      0.05,
      h,
      0.18,
      [dark, ivory, red, "#394b60", wood, "#bf8e45"][
        Math.floor(Math.random() * 6)
      ]
    );
    box(p, x + j * 0.055, y + 0.07, z + 0.092, 0.04, 0.027, 0.006, ivory);
  }
}
// Keep the shader's light count constant as stores close. Only the nearest
// two rows can light the player. The distant colour on the floor comes
// from the soft pools under each shop's own sign.
const localLights = Array.from({ length: 4 }, () => [
  lamp(scene, 0, 2.35, 0, "white", 0),
  lamp(scene, 0, 2.2, 0, "white", 0),
]);
const tvGlow = lamp(scene, 3.59, 1.8, 6, "#389dff", 0, 3);
function lightHall() {
  let index = 0;
  for (const { i, z, side, color } of shops) {
    const dz = Math.abs(cam.position.z - z);
    if (dz >= 6 || places[i].progress > 0.25) continue;
    const [inside, window] = localLights[index++];
    const brightness = 1 - T.MathUtils.smoothstep(dz, 3.5, 6);
    inside.position.set(side * 4.85, 2.35, z);
    const atDoorway = places[i].welcoming;
    window.position.set(side * (atDoorway ? 1.1 : 2.85), 2.2, z + (atDoorway ? 0.45 : 0));
    inside.color.set(i === 12 ? "#ffdbf1" : i === 13 ? "#ffdaa4" : i === 14 ? "#ffddb1" : color);
    window.color.set(atDoorway ? "#ffdfbf" : color);
    inside.intensity = 13 * brightness;
    window.intensity = (atDoorway ? 12 : 8) * brightness;
  }
  for (; index < localLights.length; index++) {
    for (const light of localLights[index]) light.intensity = 0;
  }
  // Reuse the foyer headlight for the first occupied row in view.
  if (!flash.intensity && Math.abs(cam.position.x) < 2.6) {
    const facing = Math.cos(cam.rotation.y);
    let nearest = Infinity;
    for (const p of places) {
      const dz = cam.position.z - p.g.position.z;
      if (p.progress < 0.25 && dz * facing > 3.6 && Math.abs(dz) < Math.abs(nearest))
        nearest = dz;
    }
    if (Number.isFinite(nearest)) {
      flash.position.set(0, 2.8, cam.position.z - nearest + Math.sign(nearest) * 2.2);
      flash.intensity = 12 * T.MathUtils.smoothstep(Math.abs(facing), 0.42, 0.8) *
        T.MathUtils.smoothstep(Math.abs(nearest), 3.6, 6);
    }
  }
  tvGlow.intensity = places[5].progress < 0.25 ? 6 : 0;
}
const busArt = translatedArt(600, 400, (c) => ice(c, 356, 0, false));
const doorwayPools = new T.InstancedMesh(
  plane,
  new T.MeshBasicMaterial({
    map: glow,
    color: "black",
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  }),
  shops.length * 2
);
doorwayPools.layers.set(1);
{
  const dummy = new T.Object3D();
  dummy.rotation.order = "YXZ";
  let idx = 0;
  for (const { side, z } of shops) {
    for (const x of [-2, 2]) {
      dummy.position.set(side * 3.25 - side * 0.11, 0.022, z + side * x);
      dummy.rotation.set(-Math.PI / 2, (-side * Math.PI) / 2, 0);
      dummy.scale.set(2.87, 1.1, 1);
      dummy.updateMatrix();
      doorwayPools.setMatrixAt(idx++, dummy.matrix);
    }
  }
  scene.add(doorwayPools);
}
let updateTeller: (stamps: number) => void;
export const places = shops.map((s) => {
  const { side, z, i, color, mark } = s,
    g = group(scene, side * 3.25, 0, z);
  g.rotation.y = (-side * Math.PI) / 2;
  const inside = group(g),
    live = group(g);
  box(
    g,
    0,
    1.85,
    -3.92,
    6,
    3.7,
    0.14,
    [
      "#28555e",
      "#291740",
      "#883b32",
      "#2a374a",
      "#24423a",
      "#953621",
      "#413256",
      "#294461",
      "#284840",
      "#812624",
      "#31235c",
      "#153931",
      "#292053",
      "#244638",
      "#421024",
      "#9e5478",
    ][i]
  );
  box(g, 0, 3.22, -2, 6, 0.18, 4, dark);
  for (const x of [-2.94, 2.94]) {
    box(g, x, 1.9, -1.9, 0.14, 3.8, 4, wood);
    box(g, x, 2, 0.1, 0.25, 4, 0.34, "#d5b48c");
    box(g, x, 0.25, 0.1, 0.29, 0.5, 0.38, dark);
  }
  box(g, 0, 3.85, 0, 5.9, 1.55, 0.26, "#654636");
  box(g, 0, 4.72, -0.1, 6, 0.6, 0.3, dark);
  box(g, 0, 3.24, 0.18, 5.62, 0.95, 0.19, brass);
  const lettering = fascia(i);
  const sign = box(g, 0, 3.24, 0.29, 5.5, 0.84, 0, lettering.texture);
  box(g, 0, 2.72, 0.13, 5.8, 0.13, 0.34, dark);
  {
    const shopLights = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), 4);
    const dummy = new T.Object3D();
    const tint = new T.Color(color);
    [-2, 0, 2].forEach((x, idx) => {
      dummy.position.set(x, 3.08, -1.8);
      dummy.scale.set(0.2, 0.05, 2);
      dummy.updateMatrix();
      shopLights.setMatrixAt(idx, dummy.matrix);
      shopLights.setColorAt(idx, tint);
    });
    dummy.position.set(0, 2.658, 0.24);
    dummy.scale.set(5.52, 0.023, 0.07);
    dummy.updateMatrix();
    shopLights.setMatrixAt(3, dummy.matrix);
    shopLights.setColorAt(3, ivoryColor);
    live.add(shopLights);
  }
  pool(live, 0, 0.8, 6, 6, color, 0.39);
  pool(live, 0, 1.4, 4, 2, color, 0.24);
  for (const x of [-2, 2]) {
    decal(inside, x, 1.38, 0.04, 1.76, 2.64, streaks);
    if (i === 5 || i >= 10)
      decal(inside, x, 0.718, 0.076, 1.72, 0.72, snowPaint);
    box(inside, x, 0.18, 0, 1.79, 0.36, 0.11, dark);
    for (const a of [-0.88, 0.88])
      box(inside, x + a, 1.38, 0, 0.055, 2.7, 0.11, brass);
    box(inside, x, 2.615, 0, 1.8, 0.042, 0.1, dark);
  }
  for (const x of [-2.68, 2.68]) {
    box(g, x, 1.34, 0.12, 0.04, 2.65, 0.04, brass);
  }
  pool(inside, 0, -0.035, 5.8, 0.7, "black", 0.53, 0.026);
  let motion = (t: number, q: number, adult: boolean, wound: boolean) => {};
  if (i < 4) {
    const p = inside;
    box(
      p,
      0,
      0.01,
      -2,
      5.8,
      0.02,
      4,
      ["#487976", "#18112e", "#914337", "#38414a"][i]
    );
    const ink = "#142031",
      cream = "#fff1c9";
    const card = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      text: Caption,
      bg = ink,
      fg = cream,
      font = "Arial"
    ) => box(p, x, y, z, w, h, 0, label(text, bg, fg, w / h, font));
    const ball = (
      parent: Parent,
      x: number,
      y: number,
      z: number,
      r: number,
      col: Paint
    ) => {
      const m = new T.Mesh(
        new T.SphereGeometry(r, 28, 18),
        new T.MeshStandardMaterial(
          col instanceof T.Texture ? { map: col } : { color: col }
        )
      );
      parent.add(m);
      m.position.set(x, y, z);
      return m;
    };
    const ring = (x: number, y: number, z: number, r: number, col: string) => {
      const m = new T.Mesh(
        new T.TorusGeometry(r, 0.012, 6, 48),
        new T.MeshStandardMaterial({ color: col })
      );
      m.position.set(x, y, z);
      p.add(m);
      return m;
    };
    const hot = (x: number, y: number, z: number, w: number, h: number) => {
      const m = target(box(p, x, y, z, w, h, 0.02, ink, 0), s.action, 3.55);
      m.visible = false;
    };
    hot(0, 1.25, -2.14, 2.25, 2);
    for (let j = -2; j <= 2; j++) {
      box(p, j * 1.12, 3.1, -2, 0.043, 0.06, 3.8, brass);
      box(p, j * 1.12, 0.1, -3.75, 1.1, 0.2, 0.12, dark);
    }
    pool(p, 0, -2.6, 6, 2, "black", 0.76, 0.03);
    if (i === 0) {
      const sheets = ["Laval", "Québec", "Montréal"].map((name, i) =>
        art(180, 244, (c) => {
          c.fillStyle = ivory;
          c.fillRect(0, 0, 180, 244);
          c.lineWidth = 4;
          for (let j = -8; j <= 12; j++) {
            c.strokeStyle = "#bea482";
            c.beginPath();
            c.moveTo(j * 22, 244);
            c.lineTo(j * 22 + 123, 0);
            c.stroke();
            c.beginPath();
            c.moveTo(0, j * 27);
            c.lineTo(180, j * 27 + 75);
            c.stroke();
          }
          c.lineWidth = 23;
          c.strokeStyle = "#569bb0";
          c.beginPath();
          c.moveTo(0, 132 + i * 45);
          c.bezierCurveTo(55, 20, 120, 261, 190, 90);
          c.stroke();
          c.fillStyle = [red, "#10766b", ink][i];
          c.fillRect(0, 4, 180, 62);
          print(c, name, 90, 47, 38, cream, "Georgia", 165);
          print(c, "ATLAS   •   " + (41 + i), 90, 225, 22, ink);
        })
      );
      for (let j = -1; j <= 1; j++) {
        const poster = translatedArt(480, 720, (c) => {
          const grad = c.createLinearGradient(0, 0, 80, 720);
          grad.addColorStop(0, ["#14598c", "#cd5342", "#127488"][j + 1]);
          grad.addColorStop(0.62, "#ffd686");
          grad.addColorStop(1, "#fef5dc");
          c.fillStyle = grad;
          c.fillRect(0, 0, 480, 720);
          c.fillStyle = cream;
          c.beginPath();
          c.arc(295, 256, 109, 0, 7);
          c.fill();
          for (let n = 0; n < 8; n++) {
            c.fillStyle = n % 2 ? "#135763" : "#36959c";
            c.beginPath();
            c.ellipse(
              240 + 220 * Math.sin(n * 3),
              395 + n * 32,
              365,
              64,
              0.13 * Math.cos(n),
              0,
              7
            );
            c.fill();
          }
          // A sailboat, hillside villas and the line of a diving board.
          c.fillStyle = "#203c49";
          if (j === -1) {
            c.beginPath();
            c.moveTo(94, 429);
            c.lineTo(158, 238);
            c.lineTo(158, 429);
            c.fill();
            c.fillRect(162, 230, 5, 219);
            c.fillRect(84, 444, 148, 14);
          } else if (j === 0) {
            for (let k = 0; k < 9; k++) {
              let x = 54 + k * 43,
                y = 316 + k * 7;
              c.fillStyle = cream;
              c.fillRect(x, y, 46, 94);
              c.fillStyle = red;
              c.fillRect(x - 2, y, 49, 10);
              c.fillStyle = ink;
              c.fillRect(x + 9, y + 23, 16, 31);
            }
          } else {
            c.fillRect(0, 306, 196, 14);
            c.fillRect(49, 319, 19, 104);
            c.beginPath();
            c.arc(178, 266, 21, 0, 7);
            c.fill();
          }
          print(
            c,
            ["VARADERO", "ACAPULCO", "NASSAU"][j + 1],
            240,
            100,
            68,
            cream,
            "Georgia",
            450
          );
          const fare = 569 + j * 80;
          print(
            c,
            say("7 NIGHTS   /   $" + fare, "7 NUITS   /   " + fare + " $"),
            240,
            680,
            40,
            ink
          );
          c.rotate(-0.39);
          c.fillStyle = "#ffffff22";
          c.fillRect(120, 0, 68, 900);
        });
        box(p, j * 1.72, 1.97, -3.79, 1.42, 2.14, 0.06, ivory);
        box(p, j * 1.72, 1.97, -3.75, 1.36, 2.08, 0, poster);
      }
      box(p, 0, 0.54, -2.96, 3.37, 1.06, 0.85, wood);
      for (let j = -16; j <= 16; j++)
        box(p, j * 0.1, 0.51, -2.52, 0.03, 0.99, 0.04, brass);
      box(p, 0, 1.1, -2.84, 3.5, 0.1, 1.08, cream);
      card(
        0,
        0.81,
        -2.48,
        1.48,
        0.32,
        bilingual("FREE MAPS", "PLANS GRATUITS"),
        ink,
        color
      );
      const globe = ball(
        p,
        0.99,
        1.62,
        -2.82,
        0.4,
        art(768, 384, (c) => {
          c.fillStyle = "#19779b";
          c.fillRect(0, 0, 768, 384);
          c.fillStyle = "#f2cc79";
          for (const [x, y, w, h, a] of [
            [130, 100, 100, 52, 0.3],
            [210, 230, 40, 86, -0.3],
            [403, 185, 52, 75, -0.3],
            [516, 94, 162, 54, 0.1],
            [620, 264, 48, 29, -0.2],
            [331, 64, 33, 26, 0],
          ]) {
            c.beginPath();
            c.ellipse(x, y, w, h, a, 0, 7);
            c.fill();
          }
          c.strokeStyle = "#ffffff73";
          for (let j = 0; j < 24; j++) c.strokeRect(j * 32, 0, 32, 384);
          for (let j = 0; j < 12; j++) c.strokeRect(0, j * 32, 768, 32);
        })
      );
      globe.rotation.z = -0.32;
      ring(0.99, 1.62, -2.82, 0.44, brass).rotation.y = 0.86;
      box(p, 0.99, 1.19, -2.82, 0.45, 0.08, 0.38, brass);
      const fan = group(p, -1, 1.59, -2.68);
      box(p, -1, 1.37, -2.74, 0.07, 0.45, 0.1, ink);
      for (let j = 0; j < 3; j++)
        box(fan, 0, 0, 0, 0.087, 0.52, 0.04, "#4fd0cc").rotation.z = j * 1.047;
      for (let j = 1; j <= 5; j++) ring(-1, 1.59, -2.62, j * 0.06, ink);
      const paper = group(p, -0.23, 1.164, -2.6);
      box(p, 0, 1.16, -2.6, 0.47, 0.012, 0.36, cream);
      box(paper, -0.1, 0, 0, 0.21, 0.012, 0.36, cream);
      box(p, 0.1, 1.172, -2.56, 0.31, 0.021, 0.022, "#18348c").rotation.y =
        0.53;
      let previous = 0;
      motion = (t, q) => {
        globe.rotation.y = t * 0.24;
        fan.rotation.z +=
          Math.max(0, t - previous) * 13 * Math.max(0, 1 - q * 3);
        previous = t;
        paper.rotation.z =
          (-0.41 - 0.27 * Math.sin(t * 18)) * Math.max(0, 1 - q * 5);
      };
      for (const side of [-1, 1]) {
        const rack = group(p, side * 1.99, 0.3, -1.54);
        rack.rotation.order = "YXZ";
        rack.rotation.x = -0.28;
        rack.rotation.y = -side * 0.87;
        box(rack, 0, 0.67, 0, 1.35, 1.78, 0.14, ink);
        for (let j = 0; j < 3; j++) {
          for (let k = -1; k <= 1; k++) {
            box(rack, k * 0.42, j * 0.46 + 0.32, 0.11, 0.39, 0.55, 0.09, cream);
            box(
              rack,
              k * 0.42,
              j * 0.46 + 0.32,
              0.16,
              0.37,
              0.53,
              0,
              sheets[(k + j + 1) % 3]
            ).rotation.z = 0.05 * Math.sin(3 * k + j);
          }
          box(rack, 0, j * 0.46 + 0.14, 0.19, 1.36, 0.048, 0.04, brass);
        }
      }
    }
    if (i === 1) {
      box(p, 0, 2.62, -2, 5.8, 0.15, 4, ink);
      for (let j = 0; j < 7; j++)
        box(p, 0, 2.527, -0.5 - j * 0.5, 5.8, 0.018, 0.04, "#72417e");
      const freePlayTex = label(bilingual("FREE PLAY", "JEU LIBRE"), ink, color, 0.66 / 0.2);
      const quarterTex = label(bilingual("25¢", "25 ¢"), red, cream, 0.4 / 0.2);
      const sideMarqueeTex = label(bilingual("★  BLACK ICE  ★", "★  VERGLAS  ★"), "#442866", cream, 1.36 / 0.28);
      const centerMarqueeTex = label(bilingual("★  BLACK ICE  ★", "★  VERGLAS  ★"), "#ae185f", cream, 1.36 / 0.28);
      for (let x of [-1.63, 0, 1.63]) {
        box(p, x, 1.06, -3, 1.39, 2.12, 1.19, "#160e28");
        box(p, x, 1.53, -2.39, 1.28, 0.94, 0.1, x ? "#46305d" : color);
        box(p, x, 1.51, -2.32, 1.21, 0.86, 0.06, ink);
        const screen = box(
          p,
          x,
          1.51,
          -2.28,
          1.06,
          0.71,
          0,
          x
            ? translatedArt(600, 400, (c) => {
                ice(c, x < 0 ? 498 : 182, 1, true);
                c.fillStyle = "#170c35ad";
                c.fillRect(0, 0, 600, 400);
                print(
                  c,
                  x < 0
                    ? say("97  PINE", "97  DU PIN")
                    : say("BLACK ICE", "VERGLAS"),
                  300,
                  130,
                  72,
                  x < 0 ? color : "#ffe581",
                  "monospace"
                );
                print(
                  c,
                  x < 0 ? say("LAST BUS", "DERNIER") : say("PRESS", "APPUYEZ"),
                  300,
                  257,
                  54,
                  cream,
                  "monospace"
                );
                print(
                  c,
                  x < 0
                    ? say("23:42", "23 h 42")
                    : say("THE BUTTON", "SUR LE BOUTON"),
                  300,
                  333,
                  45,
                  color,
                  "monospace"
                );
                for (let n = 0; n < 400; n += 6) {
                  c.fillStyle = "#100e3040";
                  c.fillRect(0, n, 600, 2);
                }
              })
            : busArt
        );
        box(p, x, 2.16, -2.33, 1.36, 0.28, 0, x ? sideMarqueeTex : centerMarqueeTex);
        box(p, x, 0.97, -2.23, 1.4, 0.16, 0.48, "#543466").rotation.x = 0.15;
        const button = ball(p, x, 1.07, -2.1, 0.102, "#ff3054");
        button.material.emissive.set("#bf071e");
        const price = box(p, x, 0.74, -2.38, 0.66, 0.2, 0, freePlayTex);
        const prior = motion;
        motion = (t, q, a, w) => {
          prior(t, q, a, w);
          price.visible = a;
          button.material.emissiveIntensity = q
            ? 0
            : 0.8 + 0.5 * Math.sin(4 * t);
        };
        box(p, x, 0.74, -2.39, 0.4, 0.2, 0, quarterTex);
        hot(x, 1.45, -1.97, 1.39, 1.56);
        {
          const dot = ball(p, 0, 1.51, -2.29, 0.026, cream);
          dot.material.emissive.set("white");
          const earlier = motion;
          motion = (t, q, adult, wound) => {
            earlier(t, q, adult, wound);
            screen.scale.set(
              1.06 * Math.max(0, 1 - q * 4),
              0.71 * Math.max(0, 1 - q * 10),
              1
            );
            dot.visible = q > 0 && q < 0.38;
          };
        }
      }
      for (let j of [-2, -1, 1, 2]) {
        let x = Math.sign(j) * (0.96 + 0.66 * (Math.abs(j) - 0.5));
        box(p, x, 0.45, -0.52, 0.62, 0.9, 0.63, j % 2 ? red : "#345192");
        box(p, x, 1.27, -0.52, 0.61, 0.73, 0.61, "#95ddff", 0.21);
        for (let k = 0; k < 18; k++)
          ball(
            p,
            x + 0.19 * Math.sin(k * 4),
            0.97 + k * 0.03,
            -0.52 + 0.19 * Math.cos(k * 4),
            0.106,
            [color, "#ffce42", "#37dbcc"][k % 3]
          );
        box(p, x, 1.67, -0.52, 0.65, 0.11, 0.66, red);
        ring(x, 0.62, -0.19, 0.13, ivory);
        box(p, x, 0.62, -0.16, 0.22, 0.052, 0.1, brass);
        box(p, x, 0.26, -0.19, 0.33, 0.18, 0.03, ink);
      }
    }
    if (i === 2) {
      for (let side of [-1, 1]) {
        const wall = group(p, side * 2.79, 0, -1.96);
        wall.rotation.y = (-side * Math.PI) / 2;
        box(wall, 0, 2.53, 0, 3.65, 0.24, 0.08, cream);
        box(
          wall,
          0,
          2.53,
          0.045,
          3.24,
          0.19,
          0,
          label(
            bilingual(
              "FILM DEVELOPING   •   35 mm",
              "DÉVELOPPEMENT   •   35 mm"
            ),
            cream,
            red,
            17
          )
        );
        for (let j = -2; j <= 2; j++) {
          const sample = group(wall, j * 0.67, 1.56, 0.05);
          sample.rotation.z = 0.065 * Math.sin(j + side);
          box(sample, 0, 0, 0, 0.53, 1.45, 0.03, cream);
          for (let k = -1; k <= 1; k++)
            box(
              sample,
              0,
              k * 0.45,
              0.019,
              0.434,
              0.428,
              0,
              albums[(3 + j + k) % 3]
            );
          box(sample, 0, 0.72, 0.05, 0.079, 0.17, 0.07, brass);
        }
        box(wall, 0, 0.64, 0, 3.65, 0.15, 0.2, red);
      }
      box(p, 0, 1.28, -3.05, 3.02, 2.56, 1.42, "#e6bd87");
      box(p, -0.44, 1.13, -2.32, 1.78, 2.16, 0.07, ink);
      for (let j = 0; j < 15; j++)
        box(
          p,
          -1.25 + j * 0.097,
          1.32,
          -2.21 + 0.047 * Math.sin(j * 2),
          0.12,
          1.85,
          0.17,
          j % 2 ? "#822030" : "#c33544"
        ).rotation.z = 0.035;
      card(
        0,
        2.43,
        -2.3,
        2.98,
        0.32,
        () => shopName(2).toUpperCase() + "   •   3 POSES",
        red,
        cream,
        "Georgia"
      );
      box(p, 0.95, 1.35, -2.27, 0.85, 1.85, 0.095, ink);
      for (let j = 1; j <= 4; j++)
        ring(0.95, 1.78, -2.17, j * 0.054, j % 2 ? brass : ivory);
      ball(p, 0.95, 1.78, -2.19, 0.135, "#254355");
      const tariff = card(
        0.95,
        1.34,
        -2.21,
        0.6,
        0.21,
        bilingual("$2.00", "2,00 $"),
        cream,
        red
      );
      const gratis = card(
        0.95,
        1.34,
        -2.2,
        0.7,
        0.21,
        bilingual("FREE", "GRATUIT"),
        cream,
        red
      );
      for (let j = 0; j < 4; j++) {
        box(
          p,
          0.56,
          1.51 + j * 0.112,
          -2.205,
          0.085,
          0.084,
          0.024,
          [red, cream, brass, dark][j]
        );
        box(
          p,
          1.32,
          1.51 + j * 0.112,
          -2.205,
          0.085,
          0.084,
          0.024,
          [red, cream, brass, dark][3 - j]
        );
      }
      for (let n = 0; n < 11; n++)
        box(p, 0.95, 0.54 + n * 0.022, -2.21, 0.49, 0.012, 0.026, "#413938");
      card(
        -0.48,
        2.14,
        -2.06,
        0.92,
        0.18,
        bilingual("PULL   →", "TIREZ   →"),
        cream,
        red,
        "Georgia"
      ).rotation.z = 0.042;
      box(p, 0.95, 0.9, -2.2, 0.52, 0.1, 0.14, dark);
      const slip = box(p, 0.95, 0.89, -2.12, 0.24, 0.4, 0.01, cream, 1, true);
      motion = (t, q, a) => {
        tariff.visible = !a;
        gratis.visible = a;
        slip.scale.y = 0.035 + Math.min(0.4, q * 1.34);
        slip.position.y = 0.9 - slip.scale.y / 2;
      };
      hot(0.95, 1.34, -2.08, 0.98, 2);
      for (let side of [-1, 1]) {
        card(
          2.13 * side,
          2.15,
          -3.7,
          1.27,
          0.39,
          bilingual("1 HOUR", "1 HEURE"),
          cream,
          red
        );
        for (let k = 0; k < 5; k++)
          for (let j = -1; j <= 1; j++) {
            box(
              p,
              2.13 * side + j * 0.41,
              0.47 + k * 0.33,
              -3.62,
              0.38,
              0.3,
              0.25,
              k % 2 ? cream : "#efaa23"
            );
            card(
              2.13 * side + j * 0.41,
              0.47 + k * 0.33,
              -3.48,
              0.33,
              0.13,
              "ISO " + 200 * (j + 2),
              red,
              cream
            );
          }
      }
    }
    if (i === 3) {
      for (let side of [-1, 1]) {
        const board = group(p, side * 2.77, 0, -1.62);
        board.rotation.y = (-side * Math.PI) / 2;
        box(board, 0, 1.55, 0, 2.6, 2.34, 0.08, "#77574c");
        box(
          board,
          0,
          2.56,
          0.05,
          2.54,
          0.24,
          0,
          label(
            bilingual("STRAPS   •   BUCKLES", "BRACELETS   •   BOUCLES"),
            ink,
            color,
            11
          )
        );
        for (let j = -3; j <= 3; j++)
          for (let k = 0; k < 4; k++) {
            const u = j * 0.346,
              v = 0.68 + k * 0.47;
            if (j === k && side > 0) continue;
            box(
              board,
              u,
              v,
              0.058,
              0.297,
              0.39,
              0.02,
              k % 2 ? ivory : "#b3c3dc"
            );
            box(
              board,
              u,
              v + 0.159,
              0.078,
              0.297,
              0.063,
              0.04,
              j % 2 ? red : ink
            );
            box(board, u, v - 0.04, 0.103, 0.15, 0.174, 0.082, ink);
            for (let n of [-1, 1])
              box(
                board,
                u + n * 0.036,
                v + 0.082,
                0.119,
                0.018,
                0.072,
                0.028,
                brass
              );
          }
      }
      box(p, 0, 0.4, -2.79, 4.93, 0.8, 1, wood);
      box(p, 0, 0.99, -2.78, 4.95, 0.39, 1, "#a8eaff", 0.22);
      for (let y of [0.77, 1.2]) box(p, 0, y, -2.78, 5, 0.055, 1, brass);
      for (let j = -6; j <= 6; j++) {
        box(p, j * 0.36, 0.98, -2.56, 0.33, 0.27, 0.2, j % 2 ? red : ivory);
        card(
          j * 0.36,
          0.98,
          -2.45,
          0.306,
          0.16,
          j % 3 ? "18:42" : "12:00",
          ink,
          j % 2 ? color : "#fd6441",
          "monospace"
        );
      }
      card(
        0,
        0.61,
        -2.27,
        2,
        0.27,
        bilingual("ON CONSIGNMENT", "EN CONSIGNATION"),
        ink,
        cream
      );
      box(p, 0, 1.34, -2.57, 0.63, 0.24, 0.32, ink);
      const band = box(p, 0, 1.48, -2.4, 0.18, 0.51, 0.03, wood, 1, true);
      motion = (t, q, adult, wound) =>
        band.material.color.set(adult && wound ? "#166251" : wood);
      ring(0, 1.48, -2.36, 0.145, "#ffc198");
      const face = translatedArt(600, 600, (c) => {
        dial(c, 0, 0, false, false, false);
        c.clearRect(0, 0, 600, 50);
        c.clearRect(0, 551, 600, 49);
      });
      const watch = box(p, 0, 1.48, -2.34, 0.38, 0.38, 0, face);
      watch.material.transparent = true;
      const tag = card(
        0.49,
        1.36,
        -2.33,
        0.54,
        0.18,
        bilingual("Orée   $175", "Orée   175 $"),
        cream,
        ink,
        "Georgia"
      );
      tag.rotation.z = -0.16;
      for (let k = 0; k < 7; k++) {
        box(p, -2.36 + k * 0.7, 1.24, -2.54, 0.26, 0.019, 0.26, ink);
        box(p, -2.36 + k * 0.7, 1.26, -2.54, 0.19, 0.022, 0.18, brass);
      }
      for (let x of [-1.84, 1.84]) {
        for (let j = 0; j < 5; j++) {
          box(p, x, 0.61 + j * 0.43, -3.52, 1.75, 0.04, 0.51, brass);
          for (let k = -2; k <= 2; k++) {
            let u = x + k * 0.32,
              y = 0.8 + j * 0.43;
            box(
              p,
              u,
              y,
              -3.52,
              0.282,
              0.332,
              0.18,
              [color, "#f35573", "#48ffbc"][(k + j + 3) % 3],
              0.63
            );
            for (let n = 0; n < 6; n++)
              box(p, u, y - 0.1 + n * 0.02, -3.44, 0.22, 0.01, 0.02, ink);
            card(u, y + 0.08, -3.42, 0.24, 0.08, "18:42", cream, ink);
            box(p, u, y + 0.175, -3.5, 0.12, 0.025, 0.08, brass);
          }
        }
        for (let n = 0; n < 27; n++)
          ring(
            x * 0.49 + 0.04 * Math.sin(n * 0.22),
            2.57 - n * 0.04,
            -3.21,
            0.066,
            ink
          ).rotation.x = 1.09;
      }
      box(p, 0, 2.11, -3.72, 1.61, 1.34, 0.04, cream);
      [
        bilingual("Repairs", "Réparations"),
        bilingual("Battery   $4", "Pile   4 $"),
        bilingual("Strap   $9", "Bracelet   9 $"),
        bilingual("Crystal   $6", "Verre   6 $"),
      ].forEach(
        (v, j) =>
          (card(
            0,
            2.55 - j * 0.29,
            -3.68,
            1.45,
            0.256,
            v,
            cream,
            j ? ink : red,
            "cursive"
          ).rotation.z = 0.02 * Math.sin(j))
      );
    }
  } else if (i >= 6) {
    motion = fitOut(inside, i, color, s.action);
  } else {
    box(inside, 0, 0.009, -2, 5.8, 0.016, 3.9, i === 5 ? "#743330" : "#364440");
    for (let j = 0; j < 4; j++) {
      box(inside, 0, 0.37 + j * 0.4, -3.54, 5.7, 0.07, 0.51, wood);
      stock(inside, -2.74, 0.405 + j * 0.4, -3.53, 100);
    }
    if (i === 5) {
      box(
        inside,
        0,
        2.18,
        -3.52,
        4.7,
        0.42,
        0,
        label(
          bilingual("★    NEW RELEASES    ★", "★    NOUVEAUTÉS    ★"),
          red,
          ivory,
          9
        )
      );
      box(inside, 0, 1, -3.24, 3.46, 1.96, 0.11, dark);
      for (let k = -2; k <= 2; k++)
        box(inside, k * 0.81, 1, -3, 0.035, 1.96, 0.53, wood);
      stock(inside, -1.6, 0.09, -3, 58);
      box(inside, 0, 1.91, -3, 3.45, 0.065, 0.62, wood);
      const shelfLight = new T.Mesh(cube, ivoryGlow);
      shelfLight.position.set(0, 1.87, -2.79);
      shelfLight.scale.set(3.25, 0.016, 0.06);
      inside.add(shelfLight);
      const rentedTag = label(bilingual("RENTED    •    DEC 21", "SORTI    •    21 DÉC."), red, ivory, 10);
      const availTag = label(bilingual("AVAILABLE    $3.49", "DISPONIBLE    3,49 $"), ivory, dark, 10);

      for (let j = 0; j < 8; j++) {
        const x = ((j % 4) - 1.5) * 0.81,
          y = j < 4 ? 1.55 : 0.82;
        box(inside, x, y - 0.32, -3, 0.81, 0.052, 0.53, wood);
        box(inside, x - 0.12, y, -3.01, 0.39, 0.575, 0.08, dark);
        target(
          box(inside, x - 0.12, y, -2.965, 0.375, 0.56, 0, covers[j][0]),
          String(j),
          3.75 // The bottom corner tapes are farther away on a phone.
        );
        if (j !== 1) stock(inside, x + 0.15, y - 0.29, -2.98, 4);
        box(
          inside,
          x,
          y - 0.32,
          -2.728,
          0.76,
          0.072,
          0,
          j === 1 ? rentedTag : availTag
        );
      }
      box(inside, 1.95, 0.5, -1.17, 1.68, 1, 0.89, wood);
      box(inside, 1.95, 1.03, -1.17, 1.78, 0.09, 1, dark);
      target(
        box(inside, 1.65, 1.21, -1.18, 0.58, 0.31, 0.41, "#ddd1ac"),
        "pay",
        2.7
      );
      target(
        box(
          inside,
          1.65,
          1.23,
          -0.97,
          0.5,
          0.16,
          0,
          label(bilingual("CHECKOUT", "CAISSE"), dark, ivory, 3)
        ),
        "pay"
      );
      box(inside, 2.17, 1.18, -1.11, 0.29, 0.21, 0.36, ivory);
      box(inside, 2.17, 1.29, -1.11, 0.23, 0.012, 0.05, dark);
      box(inside, 1.54, 2.53, -0.48, 0.09, 1, 0.09, dark);
      box(inside, 1.54, 2.09, -0.48, 0.83, 0.61, 0.63, dark);

      const keypad = group(inside, 1.35, 1.22, -1.18);
      keypad.rotation.y = -Math.PI / 2;
      box(keypad, 0, 0, 0, 0.36, 0.25, 0.036, dark);
      box(
        keypad,
        0,
        0.073,
        0.023,
        0.31,
        0.071,
        0,
        label(bilingual("$3.49", "3,49 $"), "#172220", "#b4ea77", 4)
      );
      for (let x = 0; x < 6; x++)
        for (let y = 0; y < 3; y++)
          box(
            keypad,
            x * 0.05 - 0.125,
            -0.018 - y * 0.034,
            0.026,
            0.04,
            0.025,
            0.013,
            x === 5 ? red : ivory
          );
      target(
        box(
          keypad,
          0,
          0.26,
          0,
          0.64,
          0.16,
          0,
          label(bilingual("CHECKOUT   /   1", "CAISSE   /   1"), red, ivory, 4)
        ),
        "pay"
      );
      box(keypad, 0, 0.18, -0.04, 0.04, 0.22, 0.04, brass);
      target(box(inside, 1.95, 0.63, -1.17, 1.68, 0.74, 0.9, wood), "pay");
      box(inside, 2.17, 1.342, -1.11, 0.19, 0.092, 0.012, ivory);
      const car = group(inside, 1.55, 1.136, -0.79);
      box(car, 0, 0, 0, 0.34, 0.074, 0.155, "#d51b21");
      box(car, 0.03, 0.052, 0, 0.159, 0.055, 0.144, dark);
      box(car, 0.03, 0.084, 0, 0.146, 0.01, 0.144, red);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const wheel = new T.Mesh(
            new T.CylinderGeometry(0.038, 0.038, 0.022, 16),
            new T.MeshStandardMaterial({ color: dark })
          );
          wheel.rotation.x = 1.57;
          wheel.position.set(a * 0.107, -0.017, b * 0.075);
          car.add(wheel);
        }
      const tv = box(live, 1.54, 2.1, -0.159, 0.69, 0.49, 0, preview);
      tv.name = "tv";
      for (let j = 0; j < 4; j++)
        box(
          inside,
          1.85 - j * 0.044,
          1.83,
          -0.154,
          0.028,
          0.022,
          0.015,
          j ? brass : "#6fe392"
        );
      // The display copy under the window and two staff picks leaned against it.
      box(inside, -1.99, 0.55, -0.55, 1.67, 1.05, 0.69, "#572536");
      box(inside, -1.99, 0.661, -0.187, 1.63, 0.042, 0.05, brass);
      for (let k = -1; k <= 1; k++) {
        const x = -2 + k * 0.42;
        box(inside, x, 0.735, -0.136, 0.397, 0.591, 0.079, dark);
        box(
          inside,
          x,
          0.735,
          -0.092,
          0.385,
          0.572,
          0,
          covers[[4, 0, 3][k + 1]][0]
        );
      }
      box(
        inside,
        -2,
        0.459,
        0.093,
        1.08,
        0.155,
        0,
        label(
          bilingual("STAFF PICKS", "NOS COUPS DE CŒUR"),
          ivory,
          red,
          7,
          "Georgia"
        )
      ).rotation.z = -0.045;
      box(inside, 0, 0.023, -0.27, 2, 0.008, 0.61, "#2e1f30");
      for (let j = -4; j <= 4; j++)
        box(inside, 0, 0.029, -0.27 + j * 0.061, 1.95, 0.005, 0.012, "#58404a");
      pool(live, 2, 0.62, 2, 3, "#499aff", 0.45);
      box(
        inside,
        2,
        0.82,
        0.09,
        1.32,
        0.25,
        0,
        label(bilingual("TAPE RETURN", "CHUTE À VIDÉOS"), red, ivory)
      );
      box(inside, 2, 0.598, 0.096, 0.98, 0.132, 0.07, brass);
      box(inside, 2, 0.598, 0.135, 0.89, 0.082, 0.021, dark);
      for (let k = 0; k < 3; k++) {
        box(inside, -2, 1.1 + k * 0.36, -0.6, 1.65, 0.045, 0.34, brass);
        stock(inside, -2.76, 1.13 + k * 0.36, -0.6, 28);
      }
    } else {
      box(inside, 0, 1, -2.82, 3.46, 2, 0.28, "#392520");
      box(
        inside,
        0,
        2.22,
        -2.83,
        3.41,
        0.44,
        0,
        label(
          bilingual("♫   LISTENING STATION", "♫   POSTE D’ÉCOUTE"),
          color,
          dark,
          7
        )
      );
      for (let j = 0; j < 3; j++)
        target(
          box(inside, (j - 1) * 1.04, 1.5, -2.64, 0.91, 0.91, 0, albums[j]),
          "track" + j,
          3.2
        );
      box(inside, 0, 0.87, -2.55, 3.55, 0.12, 0.84, wood);
      target(box(inside, 0, 0.98, -2.38, 1.1, 0.14, 0.39, dark), "track0");

      for (let k = 0; k < 9; k++)
        box(
          inside,
          -0.45 + k * 0.056,
          0.984,
          -2.178,
          0.042,
          0.057,
          0.018,
          k === 2 ? red : ivory
        );
      for (const x of [0.15, 0.39]) {
        box(inside, x, 1, -2.181, 0.21, 0.063, 0.018, dark);
        for (let j = 0; j < 7; j++)
          box(
            inside,
            x - 0.08 + j * 0.024,
            1,
            -2.17,
            0.016,
            0.028,
            0.01,
            j < 5 ? color : red
          );
      }
      const headset = group(inside, 0.82, 1.086, -2.27);
      const headphones = target(box(inside, 0.82, 1.09, -2.27, 0.53, 0.42, 0.15, dark, 0), "track0", 3.2);
      headphones.visible = false;
      const hoop = new T.Mesh(
        new T.TorusGeometry(0.185, 0.019, 12, 36, Math.PI),
        new T.MeshStandardMaterial({ color: dark })
      );
      headset.add(hoop);
      for (const x of [-0.18, 0.18]) {
        box(headset, x, -0.049, 0, 0.028, 0.14, 0.033, brass);
        const foam = new T.Mesh(
          new T.SphereGeometry(0.101, 24, 18),
          new T.MeshStandardMaterial({ color: "#171822" })
        );
        foam.scale.set(0.67, 1.14, 1);
        foam.position.set(x, -0.092, 0);
        headset.add(foam);
        box(headset, x, -0.07, 0.089, 0.045, 0.068, 0.02, brass);
      }
      const cable = new T.CatmullRomCurve3(
        [
          [0.65, 1, -2.22],
          [0.63, 0.9, -2.08],
          [0.54, 0.38, -2.04],
          [0.27, 0.62, -2.03],
          [0.23, 0.98, -2.17],
        ].map(([x, y, z]) => new T.Vector3(x, y, z))
      );
      inside.add(
        new T.Mesh(
          new T.TubeGeometry(cable, 42, 0.011, 8),
          new T.MeshStandardMaterial({ color: dark })
        )
      );
      box(
        inside,
        -1,
        0.95,
        -2.12,
        0.87,
        0.21,
        0,
        label(
          bilingual("My pick!  — Lise", "Mon choix !  — Lise"),
          ivory,
          dark,
          4,
          "Georgia"
        )
      ).rotation.z = 0.08;
      for (let x of [-2, 2]) {
        box(inside, x, 0.57, -0.72, 1.68, 1.14, 0.72, wood);
        for (let j = 0; j < 3; j++)
          box(inside, x + (j - 1) * 0.52, 1.33, -0.6, 0.49, 0.49, 0, albums[j]);
      }
      box(inside, -1.48, 0.19, 0.49, 0.58, 0.38, 0.6, "#185941");
      for (let j = 0; j < 5; j++) {
        const coil = new T.Mesh(
          new T.TorusGeometry(0.21, 0.018, 8, 36),
          new T.MeshStandardMaterial({ color: "#ce3015" })
        );
        coil.rotation.x = Math.PI / 2;
        coil.position.set(-2.38, 0.05 + j * 0.033, -1.79);
        inside.add(coil);
      }
      for (let j = 0; j < 6; j++)
        box(inside, -1.69 + j * 0.086, 0.2, 0.8, 0.052, 0.24, 0.01, dark);
      const door = group(inside, -1.1, 0, 0);
      door.rotation.y = -1.36;
      box(door, 0.55, 1.29, 0, 1.1, 2.56, 0.05, "#9bbdce", 0.22);
      for (const x of [0, 1.1]) box(door, x, 1.29, 0, 0.055, 2.58, 0.07, brass);
      for (const y of [0.1, 1, 2.55])
        box(door, 0.55, y, 0, 1.1, 0.08, 0.07, brass);
    }
  }

  for (let j = 0; j < 4; j++)
    box(g, 0, 3.81 + j * 0.17, 0.15, 5.8, 0.027, 0.045, brass);
  for (const x of [-2, 2]) {
    box(inside, x, 0.27, 0.07, 1.72, 0.05, 0.02, brass);
    box(inside, x, 2.34, 0.065, 1.72, 0.35, 0.012, "#ffffff", 0.085);
  }
  const blade = group(g, -2.75, 2.43, 0.59);
  blade.rotation.y = (side * Math.PI) / 2;
  box(blade, 0, 0, 0, 0.69, 0.69, 0.13, dark);

  const emblem = box(
    blade,
    0,
    0,
    0.075,
    0.617,
    0.617,
    0,
    label(mark, color, dark, 1)
  );
  const otherFace = box(
    blade,
    0,
    0,
    -0.075,
    0.617,
    0.617,
    0,
    (emblem.material as T.MeshBasicMaterial).map!
  );
  otherFace.rotation.y = Math.PI;
  box(g, -2.75, 2.74, 0.43, 0.061, 0.06, 0.72, brass);
  pool(live, -2.24, 0.84, 1.79, 0.32, color, 0.45, 0.018);
  if (i === 4 || i === 5) {
    for (const x of [-2.8, 2.8]) {
      const wall = group(inside, x, 0, -2);
      wall.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
      for (let j = -1; j <= 1; j++) {
        box(wall, j * 1.05, 1.78, 0, 0.97, 1.45, 0.07, dark);
        box(
          wall,
          j * 1.05,
          1.78,
          0.04,
          0.89,
          1.36,
          0,
          i === 5 ? covers[5 + j][0] : albums[j + 1]
        );
      }
      for (let j = 0; j < 5; j++)
        box(wall, 0, 0.09 + j * 0.18, 0, 3.89, 0.17, 0.06, wood);
    }
    box(
      inside,
      -1.918,
      2.38,
      0.09,
      1.42,
      0.24,
      0,
      label(bilingual("OPEN SUNDAYS", "OUVERT LE DIMANCHE"), ivory, red, 7)
    ).rotation.z = 0.045;
    for (let j = 0; j < 14; j++)
      box(inside, 0, 3.105, -j * 0.27, 5.8, 0.028, 0.023, brass);
    pool(inside, 0, -2.77, 6, 2, "black", 0.88, 0.025);
  }

  if (i < 4) {
    // The little square of adhesive the installer missed.
    box(
      g,
      -2.77,
      1.34,
      0.425,
      0.085,
      0.16,
      0,
      (emblem.material as T.MeshBasicMaterial).map!
    ).rotation.z = 0.14;
  }
  if (i >= 4) {
    box(g, -0.55, 0.026, 0.56, 0.26, 0.009, 0.17, ivory).rotation.y = 0.3;
    for (let j = 0; j < 7; j++)
      box(g, -0.55 + j * 0.01, 0.033, 0.55, 0.005, 0.004, 0.087, dark);
  }
  const trace = box(
    g,
    0,
    3.24,
    0.294,
    5.5,
    0.84,
    0,
    translatedArt(660, 100, (c) => {
      c.fillStyle = "#302c36";
      c.fillRect(0, 0, 660, 100);
      print(c, shopName(i), 330, 71, 64, "#968992", "Arial", 602);
      for (let k = 0; k < 13; k++) {
        c.fillStyle = "#332d2b";
        c.fillRect(5 + k * 54, 4, 3, 3);
        c.fillRect(5 + k * 54, 93, 3, 3);
      }
    })
  );
  // Reveal the slats at the lintel rather than stretching their spacing.
  const gate = box(g, 0, 1.34, 0.355, 5.68, 2.66, 0, shutter);
  gate.geometry = plane.clone();
  gate.material = new T.MeshStandardMaterial({ map: shutter, roughness: 0.47 });

  const bottom = group(g, 0, 0, 0.37);
  const notice = decal(bottom, 0, 1.43, 0.05, 2.72, 1.02, closedNotice(i));
  notice.material.color.setScalar(0.72);

  box(bottom, 0, 0, 0, 5.62, 0.13, 0.045, dark);
  for (const x of [-2.45, 2.45, 0]) {
    box(bottom, x, 0.13, 0, 0.32, 0.16, 0.035, "#49484a");
    box(bottom, x, 0.13, 0.03, 0.21, 0.06, 0.05, brass);
  }
  for (const x of [-2.786, 2.786])
    box(g, x, 1.34, 0.37, 0.095, 2.68, 0.07, "#514844");
  const bulbs = decal(live, 0, 2.49, 0.25, 5.42, 0.55, lights);
  const shine = pool(live, 0, 2, 2.04, 2.04, "#ffd689", 0.34, 0.018);
  shine.material.map = lace;
  shine.rotation.order = "YXZ";
  shine.rotation.y = (i % 3) * 0.4;
  // The print clears the header before it becomes visible. It rides up
  // with the rail on a reversal, leaving the enamel sign unobstructed.
  const photo = group(bottom, -2.04, 1.34, 0.075);
  const people = stage(i);
  return {
    bulbs, shine, photo, people,
    motion,
    bottom,
    notice,
    g,
    trace,
    emblem,
    otherFace,
    live,
    sign,
    lettering,
    gate,
    inside,
    progress: 0,
    lastOff: -1,
    welcoming: false,
  };
});
const prints = photograph(renderer, places.map(p => p.people.pose()));
const frameLights = decal(scene, 0, 1.8, 0.48, 6.55, 4.34, lastWindow);
frameLights.material.side = T.FrontSide;
const glints = [-1, 1].map(() => {
  const glint = decal(scene, 0, 0, 0.5, 1.4, 1.4, glow);
  glint.material.blending = T.AdditiveBlending;
  glint.material.color.set("#ffb351");
  return glint;
});
for (const [i, p] of places.entries()) {
  const print = decal(p.photo, 0, 0, 0, 1.05, 1.22, prints[i]);
  print.material.side = T.FrontSide;
  p.g.add(p.people.group);
}
// Pick the real angled planes first. In the long view the projecting signs
// can be several shops away from where a ray hits the glass behind them.
const surfaces = places.flatMap((p,i) =>
  [p.sign, p.trace, p.emblem, p.otherFace, p.photo.children[0]].map((object,j) => {
    object.userData = { i, kind: j === 4 ? "print" : "sign" };
    return object;
  }));
export function facadeAt(x: number, y: number) {
  ray.setFromCamera(new T.Vector2(x, y), cam);
  for (const {object} of ray.intersectObjects(surfaces, false)) {
    if (!object.visible || !object.parent!.visible) continue;
    return object.userData as { i: number, kind: "print" | "sign" };
  }
}
export function directoryAt(x: number, y: number) {
  ray.setFromCamera(new T.Vector2(x, y), cam);
  const uv = ray.intersectObject(mapFace, false)[0]?.uv;
  if (!uv) return -1;
  const row = Math.floor(((1 - uv.y) * 1000 - 195) / directoryPitch);
  return directoryOrder[row * 2 + Number(uv.x >= 0.5)]?.i ?? -1;
}
export function regularAt(x: number, y: number) {
  ray.setFromCamera(new T.Vector2(x, y), cam);
  let best = 14;
  let hit;
  for (const [i, p] of places.entries()) {
    const dz = Math.abs(p.g.position.z - cam.position.z);
    if (p.progress || dz >= best) continue;
    const person = p.people.notice(ray.ray);
    if (person >= 0) {
      hit = {i, person};
      best = dz;
    }
  }
  return hit;
}
for (const [p, ms] of batches) {
  const batch = new T.InstancedMesh(
    cube,
    new T.MeshLambertMaterial(),
    ms.length
  );
  ms.forEach((m, j) => {
    m.updateMatrix();
    batch.setMatrixAt(j, m.matrix);
    batch.setColorAt(j, (m.material as T.MeshStandardMaterial).color);
    p.remove(m);
    if (m.userData.id) {
      m.visible = false;
      p.add(m);
    }
  });
  p.add(batch);
}
batches.clear();
// A separate depth buffer keeps the sleeve readable against the nearest shelf.
const inspection = new T.Scene(),
  handCamera = new T.PerspectiveCamera(68, 1, 0.01, 2);
inspection.add(new T.HemisphereLight(0xfff7e9, 0xdce1ee, 2));
export const held = group(inspection);
// Centre the case above its controls. A tall phone needs a wider field
// of view to keep both edges of the cover on screen.
export function frameTape(width: number, height: number, top: number, bottom: number) {
  const room = Math.max(1, bottom - top);
  handCamera.fov = Math.max(59, T.MathUtils.radToDeg(2 * Math.atan(0.42 * room / width)));
  handCamera.setViewOffset(width, room, 0, -top, width, height);
}
export function draw(print?: T.WebGLRenderTarget, clock = 0, reduced = false) {
  lightHall();
  // At an oblique angle the side walls hide the counters. Skip those
  // interiors in the small reflection and the distant ones in the hall.
  let openCount = 0;
  let settledMask = 0;
  let gateSum = 0;
  for (let i = 0; i < places.length; i++) {
    const p = places[i];
    const distance = Math.abs(cam.position.z - p.g.position.z);
    p.inside.visible = distance < 7 && p.progress < 1;
    p.people.group.visible = distance < 11 && p.progress < 0.22;
    if (p.progress < 1) openCount++;
    if (p.progress === 0) settledMask |= 1 << i;
    else if (p.progress === 1) settledMask |= 1 << (i + 16);
    gateSum += p.progress * (i + 1);
  }
  const staticKey = language + ":" + settledMask + ":" + Number(reduced);
  const poseKey =
    Math.round(cam.position.x * 200) + "," +
    Math.round(cam.position.y * 200) + "," +
    Math.round(cam.position.z * 200) + "," +
    Math.round(cam.rotation.x * 200) + "," +
    Math.round(cam.rotation.y * 200) + "," +
    Math.round(cam.fov * 20) + "," +
    Math.round(gateSum * 100);
  reflect(scene, cam, print, clock, staticKey, poseKey, !reduced && openCount > 0);
  for (const p of places) {
    const distance = Math.abs(cam.position.z - p.g.position.z);
    p.inside.visible = distance < 12 && p.progress < 1;
    p.people.group.visible = distance < 34 && p.progress < 0.22;
  }
  if (print) renderer.setRenderTarget(print);
  renderer.render(scene, cam);
  if (print) {
    renderer.setRenderTarget(null);
    return;
  }
  if (!held.visible) return;
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(inspection, handCamera);
  renderer.autoClear = true;
}
// The same eight spines are reused on every pickup and language switch.
const spines = films.map((_, j) =>
  translatedArt(128, 1024, (c) => {
    c.fillStyle = films[j].a;
    c.fillRect(0, 0, 128, 1024);
    c.translate(64, 512);
    c.rotate(Math.PI / 2);
    c.fillStyle = ivory;
    c.font = "bold 77px Arial";
    c.textAlign = "center";
    c.fillText(filmTitle(j), 0, 27, 980);
  })
);
const front = box(held, 0, 0, 0.017, 0.19, 0.286, 0, covers[0][0]),
  back = box(held, 0, 0, -0.017, 0.19, 0.286, 0, covers[0][1]);
back.rotation.y = Math.PI;
box(held, 0, 0, 0, 0.198, 0.296, 0.033, dark);
box(held, -0.099, 0, 0, 0.011, 0.294, 0.036, "#454141");
const spine = box(held, -0.105, 0, 0, 0.027, 0.28, 0, spines[0]);
spine.rotation.y = -Math.PI / 2;
box(held, 0, 0, 0, 0.2, 0.297, 0.036, "#fffbee", 0.065);
export function select(j: number) {
  front.material.map = covers[j][0];
  back.material.map = covers[j][1];
  spine.material.map = spines[j];
}
export function animate(
  t: number,
  adult: boolean,
  wound: boolean,
  reduced = false,
  stamps = 0,
  dt = 0,
  row?: number | null,
  watching = -1,
  returned = -1,
  print = false
) {
  updateTeller(stamps);
  if (
    !reduced &&
    places[1].progress === 0 &&
    Math.floor(t * 8) !== busArt.userData.frame
  ) {
    busArt.userData.frame = Math.floor(t * 8);
    ice(busArt.image.getContext("2d"), (t * 117) % 710, t, false);
    busArt.needsUpdate = true;
  }
  modern.visible = adult;
  const night = places.reduce((n, p) => n + p.progress, 0) / places.length;
  const blue = T.MathUtils.smoothstep(night, 0.42, 1);
  for (const poster of posters)
    poster.color.setRGB(1 - 0.93 * blue, 1 - 0.88 * blue, 1 - 0.70 * blue);
  logo.material.color.setRGB(1 - night * 0.83, 1 - night * 0.76, 1 - night * 0.51);
  for (const { i, fir } of garlands) {
    const off = (places[i].progress + places[i + 1].progress) / 2;
    fir.material.color.setRGB(1 - off * 0.97, 1 - off * 0.95, 1 - off * 0.84);
  }
  skylight.color.setRGB(
    1 - 0.68 * night,
    0.89 - 0.41 * night,
    0.84 + 0.16 * night
  );
  skylight.intensity = 1.25 - 0.32 * night - 0.39 * blue;
  (mapFace.material as T.MeshBasicMaterial).color.setRGB(
    1 - 0.94 * night,
    1 - 0.91 * night,
    1 - 0.8 * night
  );
  mist.color.setRGB(0.056 - 0.038 * night, 0.043 - 0.009 * night, 0.095);
  foyer.intensity = 4 - 3.65 * night;
  foyer.color.setRGB(1 - 0.61 * night, 0.7, 0.42 + 0.58 * night);
  flash.intensity = reduced || print ? 0 : Math.max(0, 1 - Math.abs(t - 2) / 2) * 33 * (1 - night);
  flash.position.set(t * 4 - 8, 1.6, 7);
  frameLights.visible = returned >= 0 && places[returned].progress < 0.34;
  if (frameLights.visible) {
    const p = places[returned];
    if (frameLights.parent !== p.g) p.g.add(frameLights);
    frameLights.material.opacity = 1 - T.MathUtils.smoothstep(p.progress, 0.02, 0.34);
  }
  glints.forEach((light, k) => {
    light.visible = frameLights.visible && !reduced;
    if (!light.visible) return;
    const p = places[returned];
    if (light.parent !== p.g) p.g.add(light);
    const u = (t * 0.29) % 1;
    light.position.set((k ? 1 : -1) * (2.8 - Math.max(0, u * 2 - 1) * 2.8),
      0.1 + Math.min(1, 2 * u) * 3.45, 0.51);
    light.material.opacity = Math.sin(u * Math.PI) * 0.64 * frameLights.material.opacity;
  });
  if (!reduced && !print)
    for (let j = 1; j < snow.length; j += 3) snow[j] = (snow[j] + 6.987) % 7;
  flakes.attributes.position.needsUpdate = true;
  places.forEach(
    ({ bottom, gate, emblem, sign, progress, live, inside }, i) => {
      const { people, shine, bulbs, photo } = places[i];
      places[i].welcoming = row === shops[i].z && returned === i && Math.abs(cam.position.x) <= 2.2;
      const gather = row === undefined
        ? T.MathUtils.smoothstep(Math.abs(cam.position.z - shops[i].z), 2, 6)
        : places[i].welcoming ? doorwayMark : Number(row !== null && row !== shops[i].z);
      people.animate(print ? 1.5 : reduced ? 0 : t, progress, cam.position, reduced ? -1 : dt,
        gather, !places[i ^ 1].progress, watching, print);
      const off = T.MathUtils.smoothstep(progress, 0.18, 0.38);
      if (places[i].lastOff !== off) {
        places[i].lastOff = off;
        stripColor.setRGB(
          ivoryColor.r * (1 - 0.97 * off),
          ivoryColor.g * (1 - 0.93 * off),
          ivoryColor.b * (1 - 0.79 * off)
        );
        for (const idx of strips.get(i) ?? []) ceilingStrips.setColorAt(idx, stripColor);
        ceilingStrips.instanceColor!.needsUpdate = true;
      }
      bulbs.material.opacity = (1 - off) * (reduced ? 1 : 0.91 + 0.09 * Math.sin(3.5 * t + i));
      shine.material.opacity = (1 - off) * (i === returned ? 0.86 : reduced ? 0.43 : 0.43 + 0.05 * Math.sin(t * 2 + i));
      const q = Math.max(0, (progress - 0.34) / 0.66);
      places[i].motion(reduced ? 0 : t, q, adult, wound);
      places[i].otherFace.visible = emblem.visible = q === 0;
      live.visible = q === 0;
      inside.visible = q < 1;
      sign.visible = q < 0.48;
      if (sign.visible)
        places[i].lettering.detach(!reduced && progress > 0.083);
      places[i].trace.visible = !sign.visible;
      places[i].trace.material.color.setRGB(1 - 0.65 * blue, 1 - 0.55 * blue, 1 - 0.31 * blue);
      sign.material.color.setScalar(1 - Math.min(0.94, q * 2.15));
      gate.visible = bottom.visible = q > 0;
      gate.scale.y = q * 2.64;
      gate.position.y = 2.695 - gate.scale.y / 2;
      const uv = gate.geometry.attributes.uv;
      if (q > 0 && uv.getY(0) !== Math.fround(q)) {
        uv.setY(0, q);
        uv.setY(1, q);
        uv.needsUpdate = true;
      }
      bottom.position.y = 2.695 - gate.scale.y;
      const stuck = T.MathUtils.smoothstep(q, 0.76, 0.96);
      photo.visible = stuck > 0;
      photo.scale.setScalar(stuck);
      photo.rotation.z = (i % 2 ? 1 : -1) * (0.115 + (1 - stuck) * 0.14);
      // The plate rides the slats. Crop its top at the lintel on the way
      // down and back up, even when a transfer is reversed halfway through.
      const plate = places[i].notice;
      plate.material.color.setScalar(0.72 - 0.36 * blue * T.MathUtils.smoothstep(Math.abs(shops[i].z - cam.position.z), 2, 6));
      const height = T.MathUtils.clamp(gate.scale.y - 0.92, 0, 1.02);
      plate.visible = height > 0;
      if (plate.visible) {
        plate.scale.y = height;
        plate.position.y = 0.92 + height / 2;
        plate.material.map!.repeat.y = height / 1.02;
      }
      if (i === 5)
        (
          live.getObjectByName("tv") as T.Mesh<
            T.PlaneGeometry,
            T.MeshBasicMaterial
          >
        ).material.color.setScalar(
          reduced ? 1 : 0.94 + 0.06 * Math.sin(t * 19)
        );
    }
  );
}
// Project the real sign onto the viewport so the transfer follows the camera.
const projected = new T.Vector3();
export function signPoint(i: number) {
  projected.set(places[i].lettering.offset, 0, 0);
  places[i].sign.localToWorld(projected).project(cam);
  return {
    x: ((1 + projected.x) * innerWidth) / 2,
    y: ((1 - projected.y) * innerHeight) / 2,
    visible:
      Math.abs(projected.x) < 1 &&
      Math.abs(projected.y) < 1 &&
      Math.abs(projected.z) < 1,
  };
}
export function free(x: number, z: number, closing: Map<number, number>) {
  if (
    z > 11.62 ||
    z < farEnd ||
    Math.abs(x) > 5.67 ||
    (Math.abs(x + 1.49) < 0.84 && Math.abs(z - 7.33) < 0.54)
  )
    return false;
  if (x < -1.91 && x > -3.7 && z > 4.78 && z < 6.15) return false;
  if (Math.abs(x) < 2.64) return true;
  const shop = shops.find((s) => x * s.side > 0 && Math.abs(z - s.z) < 2.51);
  if (!shop || closing.has(shop.i) || places[shop.i].progress) return false;
  if (Math.abs(x) < 2.84) return true;
  if (shop.i < 4) {
    const u = Math.abs(x),
      v = Math.abs(z - shop.z);
    if (u < 3.72 && v > 0.78) return false;
    if (shop.i === 1) return u < 4.94 && (v < 0.66 || u > 4.42);
    return (
      u < [5.18, 4.94, 5.06, 5.19][shop.i] &&
      v < [1.12, 0.71, 2.45, 2.45][shop.i]
    );
  }
  if (shop.i >= 6) {
    const v = Math.abs(z - shop.z),
      u = Math.abs(x);
    return u < 5.08 && (v < 0.78 || (u > 4.04 && v < 1.96));
  }
  if (Math.abs(z - 4) > 2.51) return false;
  if (
    Math.abs(z - 4) > 0.78 &&
    Math.abs(x) < (x < 0 ? 4.56 : z > 4 ? 5.16 : 4.32)
  )
    return false;

  return !(
    (x > 3.5 && x < 5.18 && z > 4.8) ||
    (x < -5.08 && Math.abs(z - 4) < 2.1)
  );
}
// The shops beyond the arcade share a counter footprint and clear door line.
function fitOut(p: Parent, i: number, accent: string, action: string) {
  const ink = "#172738",
    paper = "#ffecc0",
    cherry = "#b82f31",
    teal = "#13786f";
  const panel = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    t: Caption,
    bg = ink,
    fg = paper,
    font = "Arial"
  ) =>
    box(
      p,
      x,
      y,
      z,
      w,
      h,
      0,
      (typeof t === "string" ? art : translatedArt)(
        512,
        Math.round((512 * h) / w),
        (c) => {
          const H = c.canvas.height;
          c.fillStyle = bg;
          c.fillRect(0, 0, 512, H);
          print(c, captionText(t), 256, H * 0.74, H * 0.67, fg, font, 482);
        }
      )
    );
  const disk = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    col: string
  ) => {
    const m = new T.Mesh(
      new T.CylinderGeometry(r, r, h, 28),
      new T.MeshStandardMaterial({ color: col, roughness: 0.46 })
    );
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };
  if (i === 14 || i === 15) {
    const cinema = i === 14;
    const velvet = "#831331", gold = "#ffdc89", rose = "#f6d0b6";
    const oak = "#5d2844";
    const hit = target(box(p, 0, 1.52, -2.33, 5.6, 2.69, 0.02, paper, 0, true), action, 4.8);
    hit.visible = false;
    box(p, 0, 0.012, -2, 5.81, 0.021, 4, cinema ? "#671634" : "#b97769");
    for (const side of [-1, 1]) {
      const x = side * 2;
      box(p,x,.49,-.38,1.66,.98,.69,cinema ? velvet : oak);
      for (let k=-5;k<=5;k++)
        box(p,x+k*.142,.58,-.027,.035,.74,.035,brass);
      box(p,x,.99,-.38,1.7,.076,.72,brass);
      panel(x,2.42,.14,1.46,.27,
        cinema ? side<0 ? bilingual("BOX OFFICE","BILLETTERIE") : bilingual("POPCORN","MAÏS SOUFFLÉ")
          : side<0 ? bilingual("WINTER  ’98","HIVER  98") : bilingual("COATS","MANTEAUX"),
        cinema ? gold : rose, cinema ? velvet : oak);
      for (const edge of [-1,1])
        box(p,x+.755*edge,1.73,-.14,.045,1.44,.06,brass);
      pool(p,x,-.42,1.4,1.3,"#ffd387",.42,.042);
    }
    if (cinema) {
      // Pleated red curtains frame the moving print, above two rows of seats.
      const paperGlow = new T.MeshBasicMaterial({ color: paper });
      const sconces = new T.InstancedMesh(cube, paperGlow, 8);
      {
        const dummy = new T.Object3D();
        let idx = 0;
        for (const side of [-1, 1]) {
          for (let k = 0; k < 8; k++) {
            const x = side * (2.05 + .097 * k);
            box(p, x, 1.56, -3.41 + .082 * Math.sin(k * 2), .119, 3.1, .12,
              [velvet, "#c3203c", "#500f2b"][k % 3]);
            box(p, x, .96, -3.24, .11, .082, .042, brass);
          }
          for (let k = 0; k < 4; k++) {
            const z = -1.46 - .51 * k;
            box(p, side * 2.728, 1.69, z, .14, .48, .16, brass);
            dummy.position.set(side * 2.72, 1.69, z);
            dummy.scale.set(.177, .34, .18);
            dummy.updateMatrix();
            sconces.setMatrixAt(idx++, dummy.matrix);
          }
        }
        p.add(sconces);
      }
      box(p,0,1.84,-3.7,4.36,2.08,.09,ink);
      const projection = art(800,360,c=>project(c,63));
      projection.generateMipmaps = false;
      projection.minFilter = T.LinearFilter;
      box(p,0,1.84,-3.64,4.14,1.86,0,projection);
      for (let row=0;row<2;row++)
        for(let k=-3;k<=3;k++) {
          const x=k*.637, z=-2.12-row*.74, h=.7-row*.11;
          box(p,x,h-.26,z,.6,.61,.2,"#60142a").rotation.x = -.12;
          box(p,x,h,z,.54,.23,.23,"#ae253b");
          box(p,x,h+.106,z,.47,.055,.19,velvet);
          box(p,x+.3,h-.24,z-.095,.057,.115,.41,brass);
        }
      panel(0,2.869,-3.37,3.51,.32,feature,gold,velvet,"Georgia");
      const bulbStrip = new T.InstancedMesh(plane, paperGlow, 27);
      {
        const dummy = new T.Object3D();
        dummy.scale.set(.059, .062, 1);
        for (let k = -13; k <= 13; k++) {
          dummy.position.set(k * .194, 2.62, .23);
          dummy.updateMatrix();
          bulbStrip.setMatrixAt(k + 13, dummy.matrix);
        }
        p.add(bulbStrip);
      }
      // Ticket booth to the left. A backlit three-line show card.
      const poster = translatedArt(432,544,c=>{
        c.fillStyle=ink;c.fillRect(0,0,432,544);
        c.fillStyle=gold;c.fillRect(8,8,416,528);
        c.fillStyle=velvet;c.fillRect(15,15,402,514);
        print(c, say("TONIGHT","CE SOIR"),216,79,49,gold,"Arial",360);
        c.save();c.translate(27,100);c.scale(378/432,171/544);project(c,59);c.restore();
        print(c,feature(),216,344,57,paper,"Georgia",366);
        print(c,say("7:15 pm","19 h 15"),216,427,67,gold,"Arial",363);
        print(c,say("SCREEN   1","SALLE   1"),216,492,33,paper,"Arial",352);
      });
      box(p,-2,1.7,-.275,.919,1.15,0,poster);
      for(const x of [1.53,2,2.47]){
        box(p,x,1.25,-.34,.37,.43,.36,paper);
        for(let k=-2;k<=2;k++)box(p,x+k*.075,1.25,-.152,.038,.43,.015,"#bc152c");
        for(let k=0;k<24;k++) {
          const a = k*2.4;
          box(p,x+Math.sin(a)*.15,1.51+.047*Math.cos(k*3),-.335+Math.cos(a)*.143,
            .114,.115,.111,k%3?gold:paper).rotation.z = a;
        }
      }
      panel(2,1.99,-.174,1.14,.24,bilingual("FRESH • HOT","BIEN CHAUD"),velvet,gold);
      let prev = -1;
      return (t: number,q:number) => {
        if (q || Math.abs(cam.position.z - shops[i].z)>6) return;
        const frame = t ? 37 + Math.floor(t*9)%75 : 63;
        if(frame === prev) return;
        prev = frame;
        project(projection.image.getContext("2d"),frame);
        projection.needsUpdate = true;
      };
    }
    // A brass rail with three full-size winter coats. The same cut and trim
    // appear on the little forms in the glass, with shelves of folded knits.
    function garment(x:number, y:number, z:number, j:number, scale:number) {
      const {color, shadow, trim} = coats[j];
      const form=group(p,x,y,z);
      form.scale.setScalar(scale);
      box(form,0,.552,0,.04,.31,.035,brass);
      for(const side of [-1,1]){
        box(form,.137*side,.437,0,.339,.044,.055,wood).rotation.z = -.42*side;
        box(form,side*.363,-.002,0,.191,.829,.221,color).rotation.z = .23*side;
        box(form,side*.448,-.396,0,.187,.086,.219,trim).rotation.z=.23*side;
        box(form,side*.103,.296,.162,.17,.341,.093,trim).rotation.z = -.52*side;
      }
      box(form,0,-.069,0,.602,1.057,.302,color);
      box(form,0,-.566,0,.619,.087,.304,shadow);
      if(j===2) for(let k=0;k<6;k++) box(form,0,.172-.126*k,.162,.607,.021,.015,shadow);
      if(j===1) box(form,0,-.08,.16,.63,.075,.036,brass);
      for (const n of j===0?[-.081,.081]:[0])
        for(let k=0;k<4;k++)box(form,n,.105-.142*k,.191,.038,.038,.028,gold);
      for (const side of [-1,1])
        box(form,side*.207,-.305,.167,.151,.043,.041,shadow).rotation.z = .7*side;
    }
    for (const x of [-2.1,2.1]) disk(x,1.41,-2.8,.039,2.6,brass);
    box(p,0,2.51,-2.81,4.39,.052,.061,brass);
    panel(0,2.84,-2.84,3.45,.37,bilingual("WINTER   COLLECTION","COLLECTION   D’HIVER"),oak,rose,"Georgia");
    for (const [k,coat] of coats.entries()) {
      const x=(k-1)*1.32;
      box(p,x,1.69,-3.63,1.214,1.905,.12,k===1?"#dd986e":"#e6c2b0");
      garment(x,1.79,-2.848,k,1.09);
      panel(x,.899,-2.47,1.12,.249,coat.name,coat.shadow,paper,"Georgia");
    }
    box(p,0,.366,-2.915,4.59,.67,.808,oak);
    box(p,0,.718,-2.89,4.67,.062,.89,brass);
    for(const side of [-1,1]) {
      const x = side*2;
      box(p,x,2.186,-.39,1.376,.028,.042,brass);
      garment(x,1.64,-.42,side<0?2:0,.787);
      for(let k=0;k<4;k++){
        box(p,x+side*.54,1.08+.099*k,-.322,.399,.098,.33,coats[k%3].color);
        box(p,x+side*.54,1.08+.099*k,-.155,.197,.045,.02,coats[k%3].trim);
      }
      for(let k=0;k<9;k++) box(p,side*2.674,1.5,-1.4-k*.239,.23,3.015,.188,k%2 ? oak : "#983151");
    }
    return () => {};
  }
  const line = i - 6,
    counter = ["#643827", "#495d77", "#255246", cherry, "#443073", "#244c40", "#332e72", "#235034"][
      line
    ];
  box(
    p,
    0,
    0.01,
    -2,
    5.8,
    0.02,
    4,
    ["#7c5745", "#aca88d", "#536864", "#ab8872", "#414573", "#b5a78a", "#46416b", "#923f26"][line]
  );
  box(p, 0, 0.51, -2.88, 5.44, 1, 0.78, counter);
  for (let k = 0; k < 46; k++)
    box(
      p,
      (k - 22.5) * 0.117,
      0.49,
      -2.475,
      0.021,
      0.88,
      0.025,
      i === 9 ? paper : wood
    );
  box(p, 0, 1.04, -2.88, 5.6, 0.11, 0.99, i === 7 ? ink : wood);
  box(p, 0, 1.06, -2.378, 5.6, 0.035, 0.012, brass);
  box(p, 0, 0.12, -2.46, 5.5, 0.14, 0.06, ink);
  const ticket = [
    bilingual("STAFF PICKS", "CHOIX DE L’ÉQUIPE"),
    bilingual("POSTCARDS", "CARTES POSTALES"),
    bilingual("LATEST EDITION", "DERNIÈRE ÉDITION"),
    bilingual("ORDER HERE", "COMMANDEZ ICI"),
    bilingual("TRY THE DEMO   •   FREE", "DÉMO   •   ESSAI GRATUIT"),
    bilingual("TELLER   01", "GUICHET   01"),
    bilingual("TRY A STEREO", "ESSAI DE CHAÎNES STÉRÉO"),
    bilingual("FOR SUPPER", "POUR LE SOUPER"),
  ][line];
  target(
    panel(0, 0.73, -2.45, 2.06, 0.32, ticket, paper, counter),
    action,
    3.7
  );
  // A broad hit area lets the whole counter work from the doorway.
  const hit = target(
    box(p, 0, 1.52, -2.33, 4.8, 1.98, 0.02, paper, 0, true),
    action,
    4.1
  );
  hit.visible = false;
  const title = [
    bilingual("Moon  ☾  Books", "Librairie  ☾  Lune"),
    bilingual("CANADA    •    POST", "POSTE    •    CANADA"),
    () => shopName(8).toUpperCase(),
    () => shopName(9),
    bilingual("PC   /   CD-ROM", "PC   /   CÉDÉROM"),
    bilingual("SINCE   1932", "DEPUIS   1932"),
    bilingual("HI-FI   •   STEREO", "HAUTE FIDÉLITÉ"),
    bilingual("FROM QUÉBEC", "DU QUÉBEC"),
  ][line];
  panel(
    0,
    i === 13 ? 2.818 : 2.773,
    -3.58,
    i >= 12 ? 3.52 : i >= 10 ? 2.68 : 4.87,
    0.48,
    title,
    i === 9 ? paper : ink,
    i === 9 ? cherry : accent,
    i === 10 ? "monospace" : i === 7 || i === 12 ? "Arial" : "Georgia"
  );
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++)
      box(p, side * 2.77, 0.42 + k * 0.36, -1.82, 0.1, 0.05, 3.36, wood);
    box(p, side * 2, 0.44, -0.44, 1.46, 0.81, 0.68, counter);
    box(p, side * 2, 0.87, -0.44, 1.52, 0.07, 0.73, brass);
    panel(
      side * 2,
      2.37,
      i >= 12 ? 0.144 : 0.048,
      i >= 12 ? 1.39 : 1.62,
      0.28,
      [
        [
          bilingual("USED BOOKS", "LIVRES USAGÉS"),
          bilingual("NEW • RARE", "NEUF • RARE"),
        ],
        [bilingual("STAMPS", "TIMBRES"), bilingual("PARCELS", "COLIS")],
        [
          bilingual("50¢", "50 ¢"),
          bilingual("EVENING EDITION", "ÉDITION DU SOIR"),
        ],
        [
          bilingual("2 FOR 1 PIZZA", "PIZZA  2 POUR 1"),
          bilingual("OPEN LATE", "OUVERT TARD"),
        ],
        ["GUIDES", bilingual("NEW RELEASES", "NOUVEAUTÉS")],
        [bilingual("SAVINGS", "ÉPARGNE"), bilingual("PASSBOOKS", "LIVRETS")],
        [bilingual("COLOUR TV", "TÉLÉ COULEUR"), bilingual("HI-FI SALE", "SOLDE STÉRÉO")],
        [bilingual("FRESH BREAD", "PAIN FRAIS"), bilingual("ORCHARD APPLES", "POMMES DU VERGER")],
      ][line][side < 0 ? 0 : 1],
      accent,
      ink
    ).rotation.z = side * 0.04;
    disk(side * 1.47, 2.85, -1.25, 0.014, 0.54, ink);
    disk(side * 1.47, 2.57, -1.25, 0.25, 0.16, counter);
    disk(side * 1.47, 2.47, -1.25, 0.21, 0.044, paper);
    pool(p, side * 1.47, -1.4, 1.6, 1.6, "#ffcc86", 0.22, 0.028);
  }
  const palette = [cherry, ink, teal, accent, "#e48e2a", paper, "#50375c"];
  let animateShop = (t: number, q: number) => {};
  if (i === 12) {
    const violet = "#2d2153", lemon = "#ffe15c";
    // Three listening stations, with the same colour rings as the demo.
    const faces = stereos.map(({ trim, model }) =>
      art(512, 252, (c) => {
        c.fillStyle = "#252233";
        c.fillRect(0, 0, 512, 252);
        for (const x of [95, 417]) {
          const cone = c.createRadialGradient(x, 141, 3, x, 141, 86);
          for (const [k, col] of ["#15152c", "#51505d", "#181721", "#4f5268", "#0f1022", trim, "#070712"].entries())
            cone.addColorStop([0, 0.22, 0.29, 0.68, 0.82, 0.9, 1][k], col);
          c.fillStyle = cone;
          c.beginPath();
          c.arc(x, 141, 86, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = trim;
          c.fillRect(x - 68, 25, 136, 6);
        }
        print(c, model, 256, 48, 32, "#fff6dd", "Arial", 142);
        c.fillStyle = "#0f1020";
        c.fillRect(180, 65, 152, 69);
        c.fillStyle = "#838593";
        c.fillRect(190, 149, 132, 65);
        print(c, "◉━◉", 256, 195, 39, "#191727");
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j === 0 ? "#ff3462" : "#bec4db";
          c.fillRect(190 + j * 23, 220, 18, 12);
        }
      })
    );
    const radio = (x: number, y: number, z: number, j: number) => {
      box(p, x, y, z, 1.23, 0.62, 0.43, ink);
      box(p, x, y, z + 0.219, 1.23, 0.61, 0, faces[j]);
      for (const side of [-1, 1])
        box(p, x + side * 0.33, y + 0.37, z, 0.045, 0.18, 0.085, ink);
      box(p, x, y + 0.44, z, 0.68, 0.044, 0.085, ink);
      box(p, x, y + 0.31, z + 0.14, 0.32, 0.036, 0.062, stereos[j].trim);
    };
    stereos.forEach(({price, trim}, j) => {
      const x = (j - 1) * 1.37;
      radio(x, 1.412, -2.73, j);
      panel(x + (j === 0 ? 0.202 : 0), 1.035, -2.359, 0.745, 0.187, () => dollars(price), trim, ink)
        .rotation.z = (1 - j) * 0.046;
      for (let k = 0; k < 9; k++)
        box(p, x + (k - 4) * 0.036, 1.45, -2.505, 0.025, 0.033 + (k * 7 % 5) * 0.018, 0.013, trim);
    });
    // A wall of cathode-ray sets, tuned to the same station.
    const bars = art(320, 240, (c) => {
      ["#fff4cc", "#ffdc48", "#3ce6d9", "#80e62b", "#ec51bf", "#f43245", "#325ee4", "#14163d"]
        .forEach((paint, k) => {
          c.fillStyle = paint;
          c.fillRect(k * 40, 0, 40, 240);
        });
      c.fillStyle = "#181b34";
      c.fillRect(0, 176, 320, 64);
      print(c, "PIN  •  98", 160, 223, 42, "#f8eedb", "monospace");
      for (let n = 0; n < 240; n += 4) {
        c.fillStyle = "#17173e43";
        c.fillRect(0, n, 320, 1);
      }
    });
    function television(x: number, y: number, z: number) {
      box(p, x, y, z, 1.04, 0.72, 0.56, "#232239");
      box(p, x - 0.071, y, z + 0.29, 0.84, 0.619, 0, bars);
      for (let k = 0; k < 7; k++)
        box(p, x + 0.43, y + 0.24 - k * 0.039, z + 0.283, 0.089, 0.02, 0.013, "#73728b");
      box(p, x + 0.427, y - 0.24, z + 0.283, 0.065, 0.039, 0.018, "#ff3456");
    }
    for (let k = -2; k <= 2; k++) {
      if (k) television(k * 1.09, 2.088, -3.48);
    }
    box(p, 0, 1.68, -3.51, 5.61, 0.086, 0.67, violet);
    box(p, 0, 2.49, -3.53, 5.62, 0.045, 0.61, accent);
    const strip = art(12, 128, (c) => {
      for (let n = 0; n < 16; n++) {
        c.fillStyle = n < 3 ? "#ff6385" : n < 7 ? lemon : accent;
        c.fillRect(0, n * 8, 12, 6);
      }
    });
    const meters = Array.from({ length: 15 }, (_, k) =>
      box(p, (k - 7) * 0.06, 2.04, -3.17, 0.042, 0.35, 0, strip)
    );
    animateShop = (t) => meters.forEach((m, k) => {
      m.scale.y = 0.31 + Math.sin(k * 0.84 + t * 5) * 0.19 + 0.08 * Math.cos(k + t * 9);
      m.position.y = 1.85 + m.scale.y / 2;
    });
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const x = side * (1.44 + k * 0.276);
        box(p, x, 1.09, -0.44, 0.25, 0.36, 0.46, palette[k]);
        box(p, x, 1.11, -0.199, 0.164, 0.12, 0.028, ink);
        box(p, x, 1, -0.199, 0.178, 0.028, 0.02, paper);
      }
      for (let j = 0; j < 6; j++)
        for (let k = 0; k < 10; k++) {
          const y = 0.59 + j * 0.36, z = -0.47 - k * 0.28;
          box(p, side * 2.715, y, z, 0.21, 0.28, 0.26, palette[(k + j * 3) % 7]);
          box(p, side * 2.603, y + 0.062, z, 0.025, 0.067, 0.17, paper);
        }
      panel(2 * side, 1.118, -0.072, 1.04, 0.234,
        () => dollars(side < 0 ? 24900 : stereos[1].price), lemon, "#9c2041").rotation.z = side * 0.08;
    }
    television(-2, 1.645, -0.402);
    radio(2, 1.59, -0.435, 1);
  }
  if (i === 13) {
    // One batch for the piles of produce, loaves and jar lids.
    const stock = new T.InstancedMesh(
      new T.SphereGeometry(1, 12, 8),
      new T.MeshLambertMaterial(),
      320
    );
    stock.count = 0;
    p.add(stock);
    const piece = new T.Object3D();
    function oval(x: number, y: number, z: number, w: number, h: number, d: number, col: string, tilt = 0) {
      piece.position.set(x, y, z);
      piece.scale.set(w, h, d);
      piece.rotation.z = tilt;
      piece.updateMatrix();
      stock.setMatrixAt(stock.count, piece.matrix);
      stock.setColorAt(stock.count++, new T.Color(col));
    }
    // Striped valance over the preserves, echoed in each window.
    for (const side of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const paint = k % 2 ? paper : cherry;
        const x = side * 2 + (k - 4) * 0.185;
        box(p, x, 2.38, -0.2, 0.185, 0.42, 0.39, paint).rotation.x = -0.35;
        oval(x, 2.15, -0.035, 0.094, 0.092, 0.039, paint);
      }
      for (let j = 0; j < 6; j++)
        for (let k = 0; k < 12; k++) {
          const y = 0.575 + j * 0.36, z = -0.46 - k * 0.24;
          box(p, side * 2.69, y, z, 0.19, 0.244, 0.19, palette[(j + Math.floor(k / 3)) % 7]);
          box(p, side * 2.59, y + 0.025, z, 0.014, 0.073, 0.162, paper);
        }
    }
    for (let j = 0; j < 3; j++) {
      const y = 1.21 + j * 0.435;
      box(p, 0, y - 0.02, -3.47, 5.6, 0.073, 0.55, wood);
      for (let k = -11; k <= 11; k++) {
        const x = k * 0.23;
        const jam = ["#962b34", "#d36423", "#673041", "#b79823", "#4e752f"][
          (Math.floor((k + 11) / 5) + j) % 5];
        box(p, x, y + 0.18, -3.41, 0.196, 0.31, 0.216, jam);
        box(p, x, y + 0.18, -3.298, 0.184, 0.145, 0.014, paper);
        box(p, x, y + 0.172, -3.285, 0.079, 0.062, 0.024, jam);
        oval(x, y + 0.34, -3.41, 0.104, 0.041, 0.112, "#d89a46");
      }
    }
    for (let k = -8; k <= 8; k++)
      box(p, k * 0.327, 2.428, -3.35, 0.327, 0.092, 0.39, k % 2 ? paper : cherry);
    const crate = (x: number, y: number, z: number, j: number) => {
      const {color, price, name} = produce[j];
      for (let k = 0; k < 3; k++) {
        box(p, x, y + k * 0.102, z, 1.25, 0.091, 0.62, k % 2 ? "#b16434" : "#da8b47");
      }
      for (const s of [-1, 1]) {
        box(p, x + s * 0.547, y + 0.097, z + 0.317, 0.085, 0.311, 0.035, wood);
        for (const h of [0, 0.19])
          box(p, x + s * 0.547, y + h, z + 0.337, 0.024, 0.024, 0.011, ink);
      }
      for (let k = 0; k < 24; k++) {
        const u = x + (k % 6 - 2.5) * 0.194 + Math.sin(k * 6.7) * 0.016,
          v = y + 0.303 + Math.floor(k / 6) * 0.062 + Math.sin(k * 9) * 0.024,
          w = z + 0.216 - Math.floor(k / 6) * 0.143;
        const paint = k % 3 ? color : ["#a1161d", "#e45010", "#b07b40"][j];
        if (j === 1) {
          oval(u, v + 0.039, w, 0.063, 0.164, 0.056, paint, -0.62);
          oval(u + 0.109, v + 0.183, w, 0.034, 0.07, 0.052, "#5f9631", -0.65);
        } else {
          oval(u, v, w, 0.101, j ? 0.078 : 0.097, 0.092, paint, Math.sin(k));
          if (!j) box(p, u, v + 0.096, w, 0.017, 0.06, 0.014, "#563328").rotation.z = Math.cos(k) * 0.4;
        }
      }
      panel(x - (j === 2 ? 0.062 : 0), y + 0.103, z + 0.351, 0.936, 0.258,
        () => name() + "  " + price + say("¢/lb", " ¢/lb"), paper, "#8b2528", "Georgia")
        .rotation.z = (j - 1) * 0.043;
    };
    produce.forEach((_, j) => crate((j - 1) * 1.34, 1.143, -2.735, j));
    crate(2, 1.038, -0.437, 0);
    for (let k = -2; k <= 2; k++) {
      const x = -2 + 0.21 * k;
      oval(x, 1.47 + 0.066 * Math.sin(k * 2), -0.48, 0.129, 0.56, 0.122, "#e29236", -k * 0.15);
      for (let j = 0; j < 3; j++)
        oval(x + k * j * 0.022, 1.48 + j * 0.136, -0.374, 0.08, 0.022, 0.012, "#ffdc85", 0.45);
    }
    for (let n = 0; n < 4; n++)
      box(p, -2, 0.969 + 0.101 * n, -0.409, 1.28, 0.082, 0.594, "#b8652f");
    panel(-2, 1.139, -0.103, 0.82, 0.211, () => dollars(125), paper, cherry, "Georgia").rotation.z = 0.06;
    // Brass scale and a roll of brown paper at the end of the counter.
    box(p, -2.36, 1.28, -2.81, 0.47, 0.36, 0.34, teal);
    disk(-2.36, 1.49, -2.81, 0.293, 0.05, brass);
    disk(-2.36, 1.297, -2.627, 0.16, 0.03, paper).rotation.x = Math.PI / 2;
    box(p, -2.36, 1.341, -2.602, 0.018, 0.144, 0.022, cherry).rotation.z = -0.47;
    disk(2.38, 1.395, -2.81, 0.168, 0.6, "#c78b54");
  }
  if (i === 10) {
    for (const side of [-1, 1]) {
      for (let row = 0; row < 2; row++) {
        const y = 1.44 + row * 0.63;
        box(p, side * 1.76, y - 0.31, -3.19, 1.98, 0.06, 0.62, wood);
        for (let j = 0; j < 4; j++) {
          const x = side * (1.04 + j * 0.48);
          box(p, x, y, -3.08, 0.44, 0.57, 0.22, ink);
          box(p, x, y, -2.96, 0.44, 0.57, 0, jackets[(j + row) % 3]);
          panel(
            x,
            y - 0.29,
            -2.86,
            0.32,
            0.096,
            j % 2
              ? bilingual("$39.95", "39,95 $")
              : bilingual("$24.95", "24,95 $"),
            accent,
            ink
          );
        }
      }
      for (let j = 0; j < 3; j++) {
        const x = side * (1.52 + j * 0.47);
        box(p, x, 1.25, -0.49, 0.45, 0.63, 0.19, ink);
        box(p, x, 1.25, -0.39, 0.45, 0.63, 0, jackets[j]);
        for (let k = 0; k < 5; k++)
          box(p, x, 0.94 + k * 0.043, -0.5, 0.46, 0.038, 0.42, palette[k]);
      }
    }
    // The wall display spills around the corner, with a stack of boxed guides.
    for (const side of [-1, 1]) {
      const wall = group(p, side * 2.68, 0, -1.76);
      wall.rotation.y = (-side * Math.PI) / 2;
      for (let row = 0; row < 6; row++) {
        for (let n = 0; n < 29; n++) {
          const y = 0.589 + 0.36 * row,
            x = (n - 14) * 0.11;
          box(
            wall,
            x,
            y,
            0,
            0.106,
            0.273,
            0.195,
            palette[(row * 3 + Math.floor(n / 3)) % 7]
          );
          box(wall, x, y + 0.066, 0.101, 0.071, 0.032, 0.008, paper);
        }
      }
      for (let n = 0; n < 6; n++)
        box(
          p,
          side * 2.31,
          1.14 + n * 0.078,
          -2.58,
          0.515,
          0.076,
          0.245,
          palette[(n + 2) % 7]
        );
      for (let y of [1.125, 1.755])
        box(p, side * 1.76, y, -2.88, 1.98, 0.032, 0.035, "#48b9e7");
    }
    box(p, 0, 1.62, -3, 1.38, 1.04, 0.91, "#c6bdb0");
    box(p, 0, 1.65, -2.54, 1.24, 0.919, 0.043, "#746b76");
    for (let j = 0; j < 9; j++)
      box(p, 0.243 + j * 0.036, 1.166, -2.538, 0.018, 0.025, 0.026, ink);
    box(p, 0.58, 1.166, -2.536, 0.056, 0.022, 0.02, "#8ff95f");
    box(p, 0, 1.111, -2.355, 1.02, 0.05, 0.396, "#b4b5bc");
    box(p, 0, 1.077, -2.32, 1.42, 0.048, 0.464, "#978989");
    box(p, 0.61, 1.136, -2.308, 0.131, 0.058, 0.18, paper);
    box(p, 0.61, 1.167, -2.278, 0.007, 0.011, 0.061, ink);
    box(p, 0, 1.65, -2.53, 1.19, 0.86, 0.05, ink);
    const attract = translatedArt(384, 276, (c) => {
      c.drawImage(jackets[0].image, 0, 98, 360, 320, 0, 0, 384, 276);
      print(c, gameTitle(0), 192, 58, 52, ink, "Georgia");
      print(c, gameTitle(0), 190, 56, 52, ivory, "Georgia");
      for (let j = 0; j < 276; j += 4) {
        c.fillStyle = "#160d3044";
        c.fillRect(0, j, 384, 1);
      }
    });
    box(p, 0, 1.65, -2.49, 1.08, 0.78, 0, attract);
    const cursor = panel(
      0,
      1.43,
      -2.48,
      0.58,
      0.094,
      bilingual("▶   ENTER", "▶   ENTRÉE"),
      ink,
      accent,
      "monospace"
    );
    animateShop = (t, q) => {
      cursor.visible = !q && t % 2 < 1.55;
    };
    panel(
      -1.94,
      1.04,
      -0.24,
      0.71,
      0.16,
      bilingual("GUIDE   $9.95", "GUIDE   9,95 $"),
      paper,
      ink
    );
    panel(
      1.96,
      1.04,
      -0.24,
      0.71,
      0.16,
      bilingual("PC   $39.95", "PC   39,95 $"),
      paper,
      ink
    );

    for (let j = 0; j < 12; j++)
      for (let k = 0; k < 3; k++)
        box(
          p,
          (j - 5.5) * 0.078,
          1.158,
          -2.207 - k * 0.072,
          0.072,
          0.05,
          0.064,
          k ? ivory : accent
        );
    panel(
      1.23,
      1.22,
      -2.425,
      0.66,
      0.155,
      bilingual("SAM’S PICK", "CHOIX DE SAM"),
      accent,
      ink,
      "Georgia"
    ).rotation.z = 0.18;
  }
  if (i === 11) {
    for (let x of [-2.56, -1.42, 0.86, 2.56])
      box(p, x, 1.75, -2.85, 0.054, 1.35, 0.09, brass);
    box(p, -0.28, 1.81, -2.85, 2.22, 1.15, 0.028, "#95ccb7", 0.22);
    box(p, -0.28, 2.385, -2.85, 2.31, 0.049, 0.08, brass);
    decal(p, -0.28, 1.81, -2.82, 2.22, 1.12, streaks);
    // Numbered safety deposit boxes line the back wall.
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 14; col++) {
        const x = (col - 6.5) * 0.388,
          y = 1.15 + 0.19 * row;
        box(
          p,
          x,
          y,
          -3.72,
          0.377,
          0.181,
          0.084,
          (row + col) % 4 ? "#715440" : "#896b4e"
        );
        box(p, x + 0.117, y, -3.67, 0.029, 0.029, 0.018, ink);
        box(p, x - 0.06, y, -3.67, 0.084, 0.028, 0.018, "#d8b475");
      }
    box(p, -0.28, 1.765, -2.878, 0.58, 0.53, 0.026, "#203937");
    box(p, -0.28, 1.18, -2.85, 2.25, 0.19, 0.055, brass);
    box(p, -0.28, 1.155, -2.79, 0.65, 0.111, 0.13, ink);
    for (const x of [-0.76, -0.63, -0.5]) {
      for (let k = 0; k < 8 + Math.floor(3 * Math.sin(x * 39)); k++)
        disk(x, 1.11 + k * 0.016, -2.49, 0.055, 0.014, k % 2 ? brass : paper);
    }
    const slip = panel(
      -0.224,
      1.119,
      -2.609,
      0.31,
      0.17,
      bilingual("DEPOSIT", "DÉPÔT"),
      paper,
      ink
    );
    slip.rotation.x = -Math.PI / 2;
    slip.rotation.z = -0.19;
    for (let j = -3; j <= 3; j++)
      box(
        p,
        -0.28 + j * 0.052,
        1.66,
        -2.81,
        0.018,
        0.26 - 0.014 * j * j,
        0.014,
        brass
      );
    const numberBoard = panel(
      -0.28,
      2.16,
      -2.784,
      0.86,
      0.27,
      "",
      ink,
      "#ff9757"
    );
    box(p, 1.68, 1.56, -3, 1.14, 0.88, 0.88, "#bdb594");
    panel(
      1.68,
      1.59,
      -2.537,
      0.96,
      0.25,
      bilingual("> BALANCE  _", "> SOLDE  _"),
      "#08251e",
      "#83fe89",
      "monospace"
    );
    box(p, 1.68, 1.58, -2.551, 1.036, 0.695, 0.012, ink);
    box(p, 1.68, 1.59, -2.544, 0.96, 0.6, 0.004, "#061b18");
    for (let n = 0; n < 6; n++)
      box(p, 1.38 + 0.113 * n, 1.402, -2.54, 0.082, 0.009, 0.002, teal);
    box(p, 1.28, 1.187, -2.546, 0.047, 0.017, 0.01, "#46ff39");
    for (let k = 0; k < 7; k++)
      box(p, 1.38 + k * 0.1, 1.14, -2.54, 0.083, 0.08, 0.19, ivory);
    box(p, 0, 1.115, -2.65, 0.58, 0.035, 0.37, teal);
    box(p, 0.49, 1.14, -2.59, 0.22, 0.08, 0.14, ink);
    disk(0.49, 1.25, -2.59, 0.06, 0.16, cherry);
    disk(0.49, 1.34, -2.59, 0.092, 0.05, cherry);
    for (const x of [1.12, 2.45]) {
      for (const z of [-1, -2]) {
        disk(x, 0.49, z, 0.033, 0.96, brass);
        disk(x, 0.05, z, 0.17, 0.06, brass);
      }
      box(p, x, 0.86, -1.5, 0.047, 0.078, 1, cherry);
    }
    box(p, 1.72, 1.18, -0.51, 0.54, 0.55, 0.43, cherry);
    panel(
      1.72,
      1.24,
      -0.28,
      0.46,
      0.21,
      bilingual("TAKE A NUMBER", "PRENEZ UN NUMÉRO")
    );
    const ticketRoll = panel(1.72, 1.03, -0.26, 0.17, 0.19, "042", paper, ink);
    let previous = -1,
      previousLanguage = language;
    updateTeller = (stamps) => {
      if (previous === stamps && previousLanguage === language) return;
      previousLanguage = language;
      previous = stamps;
      const num = String(42 + stamps).padStart(3, "0");
      for (const face of [numberBoard, ticketRoll]) {
        const tex = (face.material as T.MeshBasicMaterial).map!;
        const c = tex.image.getContext("2d") as CanvasRenderingContext2D;
        const h = c.canvas.height,
          board = face === numberBoard;
        c.fillStyle = board ? ink : paper;
        c.fillRect(0, 0, 512, h);
        print(
          c,
          board ? say("No.  ", "Nº  ") + num : num,
          256,
          h * 0.74,
          h * 0.67,
          board ? "#ff9757" : ink,
          "Arial",
          482
        );
        tex.needsUpdate = true;
      }
    };
    for (let j = 0; j < 9; j++)
      box(
        p,
        -2.43 + j * 0.11,
        1.12,
        -0.46,
        0.09,
        0.46,
        0.32,
        j % 2 ? teal : ink
      );
  }
  if (i === 6) {
    // Floor-to-ceiling stacks, display copies and a green shaded reading lamp.
    for (let row = 0; row < 4; row++) {
      const y = 1.12 + row * 0.31;
      box(p, 0, y, -3.57, 5.57, 0.032, 0.45, wood);
      for (let j = 0; j < 78; j++) {
        const h = 0.18 + 0.103 * Math.abs(Math.sin(j * 11 + row * 43)),
          x = (j - 38.5) * 0.07;
        box(
          p,
          x,
          y + h / 2,
          -3.51,
          0.064,
          h,
          0.25,
          palette[(j * 3 + row * 5 + Math.floor(j / 8)) % 7]
        );
        box(p, x, y + 0.08, -3.38, 0.05, 0.009, 0.02, brass);
      }
    }
    for (let j = 0; j < 5; j++) {
      const x = [-1.06, 0, 1.06, -2, 2][j],
        y = j < 3 ? 1.51 : 1.31,
        z = j < 3 ? -2.75 : -0.12;
      box(p, x, y, z, 0.61, 0.86, 0.1, ink);
      box(
        p,
        x,
        y,
        z + 0.056,
        0.59,
        0.84,
        0,
        translatedArt(300, 430, (c) => {
          c.fillStyle = [teal, "#542454", cherry][j % 3];
          c.fillRect(0, 0, 300, 430);
          c.fillStyle = paper;
          c.beginPath();
          c.arc(154, 211, 84, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = ink;
          for (let k = 0; k < 12; k++)
            c.fillRect(18 + k * 23, 306 - k * 12, 23, 80 + k * 12);
          print(
            c,
            [
              say("THE LAST", "LE DERNIER"),
              say("UNDER", "SOUS"),
              say("TABLE FOR", "UNE TABLE"),
            ][j % 3],
            150,
            54,
            39,
            paper,
            "Georgia",
            266
          );
          print(
            c,
            [
              say("ESCALATOR", "ESCALIER ROULANT"),
              say("THE CITY", "LA VILLE"),
              say("TWO", "POUR DEUX"),
            ][j % 3],
            150,
            99,
            40,
            paper,
            "Georgia",
            273
          );
          print(c, say("MOON PRESS", "ÉDITIONS LUNE"), 150, 369, 17, accent);
        })
      );
    }
    for (const x of [-2.07, 2.07]) {
      disk(x, 1.13, -2.8, 0.2, 0.05, brass);
      disk(x, 1.44, -2.8, 0.026, 0.58, brass);
      disk(x, 1.75, -2.8, 0.29, 0.24, teal);
      disk(x, 1.62, -2.8, 0.26, 0.035, paper);
    }
  }
  if (i === 7) {
    for (let row = 0; row < 5; row++)
      for (let k = 0; k < 15; k++) {
        const x = (k - 7) * 0.36,
          y = 1.24 + row * 0.245;
        box(
          p,
          x,
          y,
          -3.59,
          0.344,
          0.228,
          0.28,
          (k + row) % 4 ? "#abbaac" : ink
        );
        box(p, x + 0.11, y, -3.43, 0.027, 0.038, 0.03, brass);
        box(p, x - 0.03, y, -3.44, 0.13, 0.054, 0.016, paper);
      }
    for (let j = 0; j < 8; j++) {
      const x = j < 4 ? -2.1 + j * 0.46 : 1.85 + 0.16 * (j - 4),
        y = j < 4 ? 1.21 : 1.04 + (j % 2) * 0.24;
      const z = j < 4 ? -2.72 : -0.37 - (j % 2) * 0.05;
      box(p, x, y, z, 0.42, 0.24, 0.34, "#bf8856");
      box(p, x, y, z, 0.068, 0.255, 0.355, paper);
      box(p, x, y, z, 0.43, 0.033, 0.36, cherry);
    }
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.68;
      box(
        p,
        x,
        1.41,
        -2.54,
        0.62,
        0.44,
        0,
        translatedArt(310, 220, (c) => {
          c.fillStyle = [teal, "#b6533a", "#3a5196"][j];
          c.fillRect(0, 0, 310, 220);
          c.fillStyle = paper;
          c.beginPath();
          c.arc(211, 112, 55, 0, 7);
          c.fill();
          for (let k = 0; k < 18; k++)
            c.fillRect(16 * k, 166 - 60 * Math.abs(Math.sin(k * 7)), 16, 88);
          print(
            c,
            ["Montréal", "Arcade", say("Cinema", "Cinéma")][j],
            155,
            57,
            46,
            paper,
            "Georgia"
          );
          print(c, "CANADA  •  45", 155, 201, 29, ink);
        })
      );
    }
    for (const x of [-2, 1.9]) {
      const z = x < 0 ? -0.44 : -2.92;
      box(p, x, 1.43, z, 0.81, 0.95, 0.51, cherry);
      box(p, x, 1.67, z + 0.27, 0.61, 0.08, 0.03, ink);
      panel(
        x,
        1.36,
        z + 0.276,
        0.7,
        0.23,
        bilingual("✉  MAIL", "✉  POSTE"),
        cherry,
        "white"
      );
    }
    const envelope = box(p, -2, 1.61, -0.12, 0.36, 0.21, 0.013, paper, 1, true);
    animateShop = (t, q) => {
      envelope.position.y = 1.58 + 0.024 * Math.sin(t * 3) - 0.62 * q;
      envelope.rotation.z = 0.15 + q;
    };
  }
  if (i === 8) {
    const papers = [
      bilingual("NEWS", "LE SOIR"),
      bilingual("SPORTS", "SPORT"),
      "MONTRÉAL",
      bilingual("SUBWAY", "MÉTRO"),
    ];
    const textures = papers.map((name, k) =>
      translatedArt(310, 398, (c) => {
        c.fillStyle = paper;
        c.fillRect(0, 0, 310, 398);
        print(
          c,
          captionText(name),
          155,
          56,
          53,
          k % 2 ? cherry : ink,
          "Georgia",
          285
        );
        c.fillStyle = ink;
        c.fillRect(12, 67, 286, 5);
        print(
          c,
          [
            say("THE MALL", "LES GALERIES"),
            say("THE FINALS", "LES FINALES"),
            say("ON THE ICE", "SUR LA GLACE"),
            say("ROUTE 55", "LE 55"),
          ][k],
          155,
          113,
          34,
          ink,
          "Arial",
          280
        );
        c.fillStyle = palette[k + 1];
        c.fillRect(14, 127, 282, 130);
        for (let j = 0; j < 21; j++) {
          c.fillStyle = ink;
          c.fillRect(14 + j * 13, 220 - Math.sin(j * 4) * 30, 13, 89);
        }
        for (let j = 0; j < 12; j++)
          for (let l = 0; l < 3; l++)
            c.fillRect(16 + l * 96, 264 + j * 10, 85 - (j % 4) * 4, 5);
      })
    );
    for (let k = 0; k < 20; k++) {
      const x =
        k < 16
          ? ((k % 8) - 3.5) * 0.675
          : (k < 18 ? -2.33 : 1.69) + (k % 2) * 0.65;
      const y = k < 16 ? 1.35 + Math.floor(k / 8) * 0.52 : 1.34;
      const z = k < 16 ? -2.71 - Math.floor(k / 8) * 0.44 : -0.23;
      box(p, x, y, z, 0.6, 0.77, 0.14, wood).rotation.x = -0.19;
      box(
        p,
        x,
        y + 0.015,
        z + 0.08,
        0.594,
        0.76,
        0,
        textures[k % 4]
      ).rotation.x = -0.19;
      box(p, x, y - 0.31, z + 0.18, 0.66, 0.058, 0.044, brass);
    }
  }
  if (i === 9) {
    for (let row = 0; row < 6; row++)
      for (let k = 0; k < 13; k++)
        box(
          p,
          (k - 6) * 0.43,
          1.19 + row * 0.194,
          -3.79,
          0.417,
          0.18,
          0.02,
          (row + k) % 2 ? paper : cherry
        );
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 1.56;
      panel(
        x,
        2.01,
        -3.58,
        1.52,
        0.47,
        ["PIZZA", "POUTINE", bilingual("SOUP", "SOUPE")][j],
        ink,
        paper,
        "Georgia"
      );
      panel(
        x,
        1.62,
        -3.58,
        1.52,
        0.32,
        [
          bilingual("$2.50", "2,50 $"),
          bilingual("$3.75", "3,75 $"),
          bilingual("$1.95", "1,95 $"),
        ][j],
        ink,
        accent
      );
    }
    for (const x of [-2, 2]) {
      for (let j = 0; j < 4; j++) {
        box(p, x, 0.98 + j * 0.1, -0.49, 1.03, 0.095, 0.63, paper);
        panel(
          x,
          0.98 + j * 0.1,
          -0.165,
          0.86,
          0.083,
          () => shopName(9).toUpperCase() + "    •    PIZZA",
          paper,
          cherry
        );
      }
      disk(x, 1.41, -0.49, 0.41, 0.055, cherry);
      disk(x, 1.446, -0.49, 0.37, 0.028, "#ffbf48");
      for (let j = 0; j < 9; j++)
        disk(
          x + 0.26 * Math.cos(j * 2.4),
          1.468,
          -0.49 + 0.25 * Math.sin(j * 2.4),
          0.057,
          0.016,
          cherry
        );
    }
    for (const x of [-1.55, 1.55]) {
      disk(x, 0.42, -1.57, 0.07, 0.84, "#b9bfc3");
      disk(x, 0.07, -1.57, 0.28, 0.09, ink);
      disk(x, 0.85, -1.57, 0.31, 0.13, cherry);
      disk(x, 0.777, -1.57, 0.31, 0.04, paper);
    }
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.82;
      disk(x, 1.12, -2.71, 0.285, 0.048, paper);
      if (j % 2) {
        disk(x, 1.22, -2.71, 0.205, 0.17, cherry);
        disk(x, 1.31, -2.71, 0.192, 0.02, "#da933f");
      } else
        for (let k = 0; k < 20; k++)
          box(
            p,
            x + 0.121 * Math.cos(k * 2),
            1.17 + 0.007 * k,
            -2.71 + 0.13 * Math.sin(k * 3),
            0.055,
            0.039,
            0.19,
            k % 3 ? "#efae49" : paper
          ).rotation.y = k;
    }
    const steam = Array.from({ length: 10 }, (_, k) =>
      box(p, 0, 0, 0, 0.016, 0.084, 0.016, paper, 0.37, true)
    );
    animateShop = (t, q) =>
      steam.forEach((m, k) => {
        const f = (t * 0.57 + k * 0.17) % 1;
        m.position.set(
          (k % 2 ? 1 : -1) * 0.82 + Math.sin(k * 7 + t * 4) * 0.09,
          1.34 + 0.48 * f,
          -2.71
        );
        m.material.opacity = 0.48 * (1 - f) * (1 - q);
        m.rotation.z = Math.sin(t * 3 + k) * 0.38;
      });
  }
  return animateShop;
}
