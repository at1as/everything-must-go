import * as T from "three";
import { shops, films } from "./data";
import { art, label, directory, albums, covers } from "./art";
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(68, 1, 0.016, 60),
  renderer = new T.WebGLRenderer({
    canvas: document.querySelector("canvas")!,
    antialias: true,
  });
scene.background = new T.Color("#7893b1");
scene.fog = new T.FogExp2("#605766", 0.029);
scene.add(cam, new T.HemisphereLight(0xffeddc, 0x796276, 1.09));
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
export function aim() {
  ray.setFromCamera(new T.Vector2(), cam);
  for (const { object: o, distance: d } of ray.intersectObjects(targets, false))
    if (d < o.userData.range) {
      const id = o.userData.id as string;
      if (id === "exit" || id === "map") return id;
      const i = id.startsWith("track") ? 4 : 5;
      if (!places[i].progress && cam.position.x * shops[i].side > 2.93)
        return id;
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
  c.fillStyle = "#d0bb9c";
  c.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 26000; j++) {
    c.fillStyle = ["#46302530", "#fffad93d", "#60444430"][j % 3];
    c.fillRect(Math.random() * 512, Math.random() * 512, Math.random() * 5, 3);
  }
  c.strokeStyle = "#917d68";
  c.lineWidth = 5;
  c.strokeRect(0, 0, 512, 512);
});
tile.wrapS = tile.wrapT = T.RepeatWrapping;
tile.repeat.set(14, 26);
const floor = box(scene, 0, 0, 0, 14, 26, 0, tile);
floor.rotation.x = -Math.PI / 2;
floor.material = new T.MeshStandardMaterial({ map: tile, roughness: 0.48 });
for (const side of [-1, 1]) {
  for (const x of [2.14, 2.36])
    box(scene, x * side, 0, 0, x === 2.14 ? 0.22 : 0.04, 0.012, 26, red);
  box(scene, side * 3.5, 2, 10, 1, 4, 6, wood);
  box(scene, side * 3.4, 2, -12, 1, 4, 2, wood);
}
box(scene, 0, 3.35, 10.7, 7, 0.3, 4.6, "#695344");
box(scene, 0, 5, 0, 18, 0.2, 29, "#658193");
for (let j = -11; j <= 7; j += 2) {
  box(scene, 0, 4.66, j, 7, 0.28, 0.16, "#635046");
  for (let x = -2; x <= 2; x++) box(scene, x, 4.81, j, 0.04, 0.08, 2, dark);
  for (const x of [-2.55, 2.55]) {
    box(scene, x, 4.42, j, 0.72, 0.19, 1.98, wood);
    box(scene, x, 4.31, j, 0.15, 0.04, 1.85, label(" ", ivory, ivory));
  }
}
for (let j = 0; j < 10; j++) {
  box(scene, 0, j * 0.18, -11.4 - j * 0.32, 5, 0.21, 0.34, "#78706c");
  box(scene, 0, j * 0.18 + 0.1, -11.24 - j * 0.32, 5, 0.02, 0.04, brass);
}
box(scene, 0, 2, -14.6, 7, 5, 0.2, dark);
box(
  scene,
  0,
  2.85,
  -11,
  3,
  0.61,
  0,
  label("↓   MÉTRO   •   PIN", "#184481", "white")
);
for (let x of [-1.4, 1.4]) box(scene, x, 1, -11.4, 0.08, 0.08, 1.3, brass);
box(scene, 0, 0.65, -11.16, 6, 0.06, 0.08, brass);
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
  label("SORTIE", "#147047", "white", 3.5)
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
const dir = group(scene, -2.19, 1.34, 7.33);
dir.rotation.y = 0.53;
dir.scale.set(0.81, 0.87, 1);
box(dir, 0, 0, 0, 1.39, 1.71, 0.14, brass);
box(dir, 0, -1.1, -0.08, 0.22, 0.95, 0.18, dark);
target(box(dir, 0, 0, 0.075, 1.29, 1.61, 0, directory), "map", 3.4);
const modern = group(scene);
box(
  modern,
  6.46,
  2.49,
  4,
  2.1,
  0.16,
  0,
  label("LOCATION GRATUITE   •   CE SOIR", ivory, red, 12)
).rotation.y = -Math.PI / 2;
box(
  modern,
  -5.99,
  2.56,
  4,
  2.12,
  0.17,
  0,
  label("30 ANS   /   1996 – 2026", dark, ivory, 11)
).rotation.y = Math.PI / 2;
const fade = box(
  dir,
  0.38,
  -0.745,
  0.08,
  0.36,
  0.08,
  0.005,
  "#fffbe0",
  1,
  true
);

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
  for (let j = 0; j < 9; j++)
    box(scene, side * 2.997, j * 0.36, 10, 0.02, 0.02, 6, brass);
  box(scene, side * 2.97, 0.17, 10, 0.12, 0.34, 6, dark);
  box(
    scene,
    side * 1.41,
    1.19,
    -12.44,
    0.058,
    0.064,
    3.1,
    brass
  ).rotation.x = 0.52;
  for (let j = 0; j < 4; j++)
    box(
      scene,
      side * 1.41,
      0.46 + j * 0.36,
      -11.42 - j * 0.64,
      0.048,
      1,
      0.048,
      brass
    );
}
pool(scene, -2.19, 7.34, 2, 1.2, "black", 0.83);
box(scene, 0, 3.06, 7.5, 5.94, 0.12, 0.34, brass);
box(scene, 0, 2.95, 7.5, 4.8, 0.08, 0.23, label(" ", ivory, ivory));
lamp(scene, 0, 3, 7.6, "#ffdda6", 4);
for (let j = -11; j < 8; j += 0.25)
  box(scene, 0, 4.865, j, 5, 0.02, 0.02, "#425569");
for (let j = -2; j < 2; j += 0.25)
  box(scene, j, 4.86, -2, 0.02, 0.02, 20, "#425569");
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
export const places = shops.map((s) => {
  const { side, z, i, color, name, mark } = s,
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
    ["#28555e", "#291740", "#883b32", "#2a374a", "#24423a", "#953621"][i]
  );
  box(g, 0, 3.22, -2, 6, 0.18, 4, dark);
  for (const x of [-2.94, 2.94]) {
    box(g, x, 1.9, -1.9, 0.14, 3.8, 4, wood);
    box(g, x, 2, 0.1, 0.25, 4, 0.34, "#d5b48c");
    box(g, x, 0.25, 0.1, 0.29, 0.5, 0.38, dark);
  }
  box(g, 0, 3.85, 0, 5.9, 1.55, 0.26, "#654636");
  box(g, 0, 3.24, 0.18, 5.62, 0.95, 0.19, brass);
  const sign = box(
    g,
    0,
    3.24,
    0.29,
    5.5,
    0.84,
    0,
    label(
      mark + "  " + name,
      i === 5 ? "#b63816" : i === 4 ? "#14473e" : dark,
      i === 5 ? "#fff2ab" : color,
      6.55,
      i === 4 || i === 0 ? "Georgia" : "Arial"
    )
  );
  box(g, 0, 2.72, 0.13, 5.8, 0.13, 0.34, dark);
  for (let x of [-2, 0, 2])
    box(live, x, 3.08, -1.8, 0.2, 0.05, 2, label(" ", color, color));
  lamp(live, 0, 2.35, -1.6, color, 13);
  lamp(live, 0, 2.2, 0.4, color, 8);
  pool(live, 0, 0.8, 6, 6, color, 0.39);
  pool(live, 0, 1.4, 4, 2, color, 0.24);
  for (const x of [-2, 2]) {
    box(inside, x, 1.38, 0, 1.76, 2.64, 0.038, "#abdcf6", 0.13);
    box(inside, x, 0.18, 0, 1.79, 0.36, 0.11, dark);
    for (const a of [-0.88, 0.88])
      box(inside, x + a, 1.38, 0, 0.055, 2.7, 0.11, brass);
    box(inside, x, 2.12, 0, 1.8, 0.042, 0.1, dark);
  }
  if (i < 4) {
    box(g, 0, 1.36, 0, 2.3, 2.72, 0.06, "#8db2ca", 0.21);
    box(g, 0, 1, 0.05, 0.7, 0.05, 0.12, brass);
    box(
      g,
      0,
      2.22,
      -1.5,
      3.7,
      0.47,
      0,
      label(
        [
          "LA HAVANE   399 $",
          "PARTIE   •   25¢",
          "PHOTOS EN 1 HEURE",
          "RÉPARATIONS",
        ][i],
        color,
        dark,
        8
      )
    );
    for (let j = -2; j <= 2; j++) {
      const x = j * 1.04;
      box(g, x, 0.4, -0.94, 1, 0.8, 0.77, i === 1 ? dark : wood);
      if (i === 0) {
        box(g, x, 1.37, -1, 0.79, 1.12, 0, covers[6][0]);
        box(
          g,
          x,
          1,
          -0.56,
          0.8,
          0.28,
          0,
          label(
            ["CUBA", "NICE", "QUÉBEC", "PARIS", "LIMA"][j + 2],
            ivory,
            dark,
            3
          )
        );
      }
      if (i === 1) {
        box(g, x, 1.32, -1, 0.94, 1.18, 0.65, dark);
        box(g, x, 1.42, -0.65, 0.77, 0.59, 0, albums[(j + 3) % 3]);
        box(g, x, 1.85, -0.64, 0.88, 0.11, 0.03, color);
        box(g, x, 1, -0.57, 0.88, 0.11, 0.38, red);
      }
      if (i === 2) {
        box(g, x, 1.47, -1, 0.82, 1.14, 0, covers[3][0]);
        for (let k = -1; k <= 1; k++) {
          box(g, x + k * 0.3, 0.94, -0.48, 0.26, 0.19, 0.18, dark);
          box(g, x + k * 0.3, 0.94, -0.37, 0.12, 0.12, 0.09, brass);
        }
      }
      if (i === 3)
        for (let k = 0; k < 2; k++) {
          box(g, x, 1.09 + k * 0.58, -0.9, 0.85, 0.55, 0.55, dark);
          box(
            g,
            x,
            1.1 + k * 0.58,
            -0.61,
            0.67,
            0.42,
            0,
            label(
              "18:42",
              "#101523",
              j % 2 ? color : "#ff6940",
              1.6,
              "monospace"
            )
          );
        }
    }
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
        label("★    NOUVEAUTÉS    ★", red, ivory, 9)
      );
      box(inside, 0, 1, -3.24, 3.46, 1.96, 0.11, dark);
      for (let k = -2; k <= 2; k++)
        box(inside, k * 0.81, 1, -3, 0.035, 1.96, 0.53, wood);
      stock(inside, -1.6, 0.09, -3, 58);
      box(inside, 0, 1.91, -3, 3.45, 0.065, 0.62, wood);
      box(inside, 0, 1.87, -2.79, 3.25, 0.016, 0.06, label(" ", ivory, ivory));

      for (let j = 0; j < 8; j++) {
        const x = ((j % 4) - 1.5) * 0.81,
          y = j < 4 ? 1.55 : 0.82;
        box(inside, x, y - 0.32, -3, 0.81, 0.052, 0.53, wood);
        box(inside, x - 0.12, y, -3.01, 0.39, 0.575, 0.08, dark);
        target(
          box(inside, x - 0.12, y, -2.965, 0.375, 0.56, 0, covers[j][0]),
          String(j),
          3.35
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
          label(
            j === 1 ? "SORTI    •    21 DÉC." : "DISPONIBLE    3,49 $",
            j === 1 ? red : ivory,
            j === 1 ? ivory : dark,
            10
          )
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
          label("CAISSE", dark, ivory, 3)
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
        label("3,49 $", "#172220", "#b4ea77", 4)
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
          label("CAISSE   /   1", red, ivory, 4)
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
      const tv = box(
        live,
        1.54,
        2.1,
        -0.159,
        0.69,
        0.49,
        0,
        label("▶   LECTURE", "#459bff", "white", 3)
      );
      tv.name = "tv";
      lamp(live, 2, 1.8, -0.34, "#389dff", 6, 3);
      pool(live, 2, 0.62, 2, 3, "#499aff", 0.45);
      box(
        inside,
        2,
        0.75,
        0.05,
        1.32,
        0.25,
        0,
        label("CHUTE À VIDÉOS", red, ivory)
      );
      box(inside, 2, 0.54, 0.05, 0.82, 0.09, 0.07, dark);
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
        label("♫   POSTE D’ÉCOUTE", color, dark, 7)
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
        label("Mon choix !  — Lise", ivory, dark, 4, "Georgia")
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
    pool(g, x, 0.11, 2.87, 1.1, "black", 0.94, 0.022);
    box(inside, x, 0.27, 0.07, 1.72, 0.05, 0.02, brass);
    box(inside, x, 2.34, 0.065, 1.72, 0.35, 0.012, "#ffffff", 0.085);
  }
  const blade = group(g, -2.37, 2.51, 0.59);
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
  box(g, -2.37, 2.91, 0.59, 0.07, 0.37, 0.07, brass);
  for (let k = 0; k < 4; k++)
    pool(live, -2.36 + k * 0.08, 0.84, 1.55, 0.32, color, 0.14, 0.018);
  if (i >= 4) {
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
      -2,
      2.38,
      0.09,
      1.6,
      0.24,
      0,
      label("OUVERT LE DIMANCHE", ivory, red, 7)
    ).rotation.z = 0.045;
    for (let j = 0; j < 14; j++)
      box(inside, 0, 3.105, -j * 0.27, 5.8, 0.028, 0.023, brass);
    pool(inside, 0, -2.77, 6, 2, "black", 0.88, 0.025);
  }

  if (i >= 4) {
    box(g, -0.55, 0.026, 0.56, 0.26, 0.009, 0.17, ivory).rotation.y = 0.3;
    for (let j = 0; j < 7; j++)
      box(g, -0.55 + j * 0.01, 0.033, 0.55, 0.005, 0.004, 0.087, dark);
  }
  const gate = group(g, 0, 0, 0.32);
  const slats = Array.from({ length: 24 }, (_, j) =>
    box(
      gate,
      0,
      0,
      0,
      5.68,
      0.109,
      0.065,
      j === 23 ? dark : j % 2 ? "#757573" : "#858381",
      1,
      true
    )
  );

  const bottom = group(g, 0, 0, 0.37);
  box(bottom, 0, 0, 0, 5.62, 0.13, 0.045, dark);
  for (const x of [-2.45, 2.45, 0]) {
    box(bottom, x, 0.13, 0, 0.32, 0.16, 0.035, "#49484a");
    box(bottom, x, 0.13, 0.03, 0.21, 0.06, 0.05, brass);
  }
  for (const x of [-2.786, 2.786])
    box(g, x, 1.34, 0.37, 0.095, 2.68, 0.07, "#514844");
  return { bottom, g, emblem, live, sign, slats, inside, progress: 0 };
});
for (const [p, ms] of batches) {
  const batch = new T.InstancedMesh(
    cube,
    new T.MeshStandardMaterial(),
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
export function draw() {
  renderer.render(scene, cam);
  if (!held.visible) return;
  handCamera.aspect = cam.aspect;
  handCamera.updateProjectionMatrix();
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(inspection, handCamera);
  renderer.autoClear = true;
}
const front = box(held, 0, 0, 0.017, 0.19, 0.286, 0, covers[0][0]),
  back = box(held, 0, 0, -0.017, 0.19, 0.286, 0, covers[0][1]);
back.rotation.y = Math.PI;
box(held, 0, 0, 0, 0.198, 0.296, 0.033, dark);
box(held, -0.099, 0, 0, 0.011, 0.294, 0.036, "#454141");
const spine = box(held, -0.105, 0, 0, 0.027, 0.28, 0, label("", dark, ivory));
spine.rotation.y = -Math.PI / 2;
box(held, 0, 0, 0, 0.2, 0.297, 0.036, "#fffbee", 0.065);
export function select(j: number) {
  front.material.map = covers[j][0];
  back.material.map = covers[j][1];
  spine.material.map?.dispose();
  spine.material.map = art(128, 1024, (c) => {
    c.fillStyle = films[j].a;
    c.fillRect(0, 0, 128, 1024);
    c.translate(64, 512);
    c.rotate(Math.PI / 2);
    c.fillStyle = ivory;
    c.font = "bold 77px Arial";
    c.textAlign = "center";
    c.fillText(films[j].title, 0, 27, 980);
  });
}
export function animate(t: number, adult: boolean) {
  modern.visible = fade.visible = adult;
  flash.intensity = Math.max(0, 1 - Math.abs(t - 2) / 2) * 33;
  flash.position.x = t * 4 - 8;
  for (let j = 1; j < snow.length; j += 3) snow[j] = (snow[j] + 6.987) % 7;
  flakes.attributes.position.needsUpdate = true;
  places.forEach(
    ({ bottom, slats, emblem, sign, progress: q, live, inside }, i) => {
      emblem.visible = q === 0;
      live.visible = q === 0;
      inside.visible = q < 1;
      sign.material.color.setScalar(q ? 0.11 : 1);
      slats.forEach((m, j) => {
        m.visible = q > 0;
        m.position.y = 2.69 - Math.max(0, q * 24 - 23 + j) * 0.11;
      });
      bottom.visible = q > 0;
      bottom.position.y = slats[23].position.y;
      if (i === 5)
        (
          live.getObjectByName("tv") as T.Mesh<
            T.PlaneGeometry,
            T.MeshBasicMaterial
          >
        ).material.color.setScalar(0.9 + 0.1 * Math.sin(t * 37));
    }
  );
}
export function free(x: number, z: number) {
  if (
    z > 11.62 ||
    z < -10.8 ||
    Math.abs(x) > 5.67 ||
    (Math.abs(x + 2.19) < 0.96 && Math.abs(z - 7.33) < 0.54)
  )
    return false;
  if (x < -1.91 && x > -3.7 && z > 4.78 && z < 6.15) return false;
  if (Math.abs(x) < 2.64) return true;
  if (Math.abs(x) < 2.84 && !places[x < 0 ? 4 : 5].progress) return true;
  if (Math.abs(z - 4) > 2.51) return false;
  if (
    Math.abs(z - 4) > 0.78 &&
    Math.abs(x) < (x < 0 ? 4.56 : z > 4 ? 5.16 : 4.32)
  )
    return false;
  if (places[x < 0 ? 4 : 5].progress > 0) return false;
  return !(
    (x > 3.5 && x < 5.18 && z > 4.8) ||
    (x < -5.08 && Math.abs(z - 4) < 2.1)
  );
}
