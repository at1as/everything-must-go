import { appName, say, shopName } from "./language";
import { directoryOrder, shops } from "./data";
type C = CanvasRenderingContext2D;
const tau = Math.PI * 2;
export function ice(c: C, door: number, time: number, brake: boolean) {
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), y, w, h);
  };
  const gold = "#ffd865",
    ink = "#181437",
    snow = "#d9fbff",
    pink = "#ff5373";
  rect(0, 0, 600, 400, "#31235b");
  rect(407, 44, 54, 54, snow);
  for (let j = 0; j < 16; j++) {
    let h = 56 + Math.round(48 * Math.sin(j * 13));
    rect(j * 40, 182 - h, 38, h, ink);
    for (let k = 0; k < 5; k++)
      if (k * 16 < h - 13)
        rect(j * 40 + 6 + ((j + k) % 3) * 9, 187 - h + k * 16, 6, 7, gold);
  }
  rect(0, 182, 600, 218, "#826fc0");
  rect(0, 233, 600, 12, snow);
  for (let j = 0; j < 45; j++)
    rect((j * 97) % 600, 260 + ((j * 13) % 140), 6 + (j % 4) * 9, 3, "#bbbaff");
  rect(406, 144, 125, 88, "#63b9d9");
  for (let x of [406, 466, 526]) rect(x, 144, 6, 89, ink);
  rect(397, 136, 143, 9, snow);
  rect(493, 171, 15, 20, ink);
  rect(490, 166, 20, 9, gold);
  rect(488, 188, 24, 34, pink);
  rect(493, 221, 6, 12, ink);
  rect(503, 221, 6, 12, ink);
  rect(498, 231, 4, 169, gold);
  const x = door - 190;
  rect(x, 342, 222, 11, "#514783");
  rect(x, 251, 222, 82, snow);
  rect(x, 262, 222, 43, ink);
  for (let j = 0; j < 5; j++)
    rect(x + 6 + j * 31, 267, 26, 29, j % 2 ? "#ffbf68" : gold);
  rect(x, 305, 222, 17, "#247dad");
  rect(door - 15, 266, 30, 66, ink);
  for (let j of [-11, 2]) rect(door + j, 269, 9, 55, gold);
  for (let j of [35, 153]) {
    rect(x + j, 323, 26, 24, ink);
    rect(x + j + 7, 329, 12, 12, "#bbbaff");
  }
  rect(x, 298, 8, 23, brake ? "#ff172b" : "#b84153");
  rect(x + 210, 310, 12, 9, gold);
  for (let j = 0; j < 94; j++)
    rect(
      (j * 71 + time * 23) % 600,
      Math.floor((j * 119 + time * 63) % 400),
      3,
      3,
      snow
    );
  c.font = "bold 23px monospace";
  c.fillStyle = snow;
  c.textAlign = "left";
  c.fillText(say("97   PINE", "97   DU PIN"), 17, 32);
  c.fillStyle = gold;
  c.fillText(brake ? say("BRAKE", "FREIN") : "▶ ▶", 19, 385);
}
export function dial(
  c: C,
  value: number,
  seconds: number,
  wound: boolean,
  green: boolean,
  blind: boolean,
  control = "",
  progress = 1
) {
  const ink = "#301f24",
    gold = "#df916b",
    ivory = "#fff0cb";
  c.clearRect(0, 0, 600, 600);
  function disc(
    x: number,
    y: number,
    r: number,
    fill: string | CanvasGradient
  ) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = fill;
    c.fill();
  }
  function line(
    x: number,
    y: number,
    a: number,
    r: number,
    end: number,
    w: number,
    col: string
  ) {
    c.beginPath();
    c.moveTo(x + Math.sin(a) * r, y - Math.cos(a) * r);
    c.lineTo(x + Math.sin(a) * end, y - Math.cos(a) * end);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function text(v: string, x: number, y: number, size: number, col = ink) {
    c.textAlign = "center";
    c.font = "bold " + size + "px Georgia";
    c.fillStyle = col;
    c.fillText(v, x, y);
  }
  const metal = c.createLinearGradient(80, 80, 505, 520);
  [
    "#6a2c20",
    "#ffb991",
    "#ffefe0",
    "#bf643c",
    "#642821",
    "#ffd3ae",
    "#9c513b",
  ].forEach((v, j) => metal.addColorStop(j / 6, v));
  c.fillStyle = green ? "#164139" : "#572c24";
  c.fillRect(196, 0, 208, 600);
  for (let j = 0; j < 60; j++)
    for (const x of [206, 390]) {
      c.fillStyle = "#dda076";
      c.fillRect(x, j * 10, 3, 6);
    }
  for (const a of [-0.48, 0, 0.48]) {
    const active =
      control === "wind" ? a === 0 : control === "zero" ? a > 0 : a < 0;
    c.save();
    if (active) c.translate(-12 * Math.sin(progress * Math.PI), 0);
    line(300, 300, Math.PI / 2 + a, 225, 279, 24, ink);
    line(300, 300, Math.PI / 2 + a, 261, 282, a ? 44 : 53, gold);
    for (let j = -3; j <= 3; j++)
      line(
        300,
        300,
        Math.PI / 2 +
          a +
          (j + (!a && control === "wind" ? (progress * 3) % 1 : 0)) * 0.022,
        261,
        281,
        1,
        ink
      );
    c.restore();
  }
  disc(300, 300, 251, metal);
  disc(300, 300, 233, ink);
  disc(300, 300, 229, metal);
  disc(300, 300, 221, ivory);
  for (let i = 0; i < 300; i++)
    line(
      300,
      300,
      (tau * i) / 300,
      216,
      i % 25 ? (i % 5 ? 211 : 204) : 196,
      i % 25 ? 1 : 4,
      ink
    );
  for (let j = 1; j <= 12; j++)
    if (j !== 3 && j !== 9)
      text(
        String(j * 5),
        300 + 173 * Math.sin((j * tau) / 12),
        309 - 173 * Math.cos((j * tau) / 12),
        24
      );
  text("ORÉE", 300, 189, 29);
  text(say("T W O    •    1 7", "D E U X    •    1 7"), 300, 210, 12);
  text(say("SHOCKPROOF", "ANTICHOC"), 300, 402, 14);
  text(
    wound ? say("MECHANICAL", "MÉCANIQUE") : say("WIND", "REMONTAGE"),
    300,
    425,
    14
  );
  for (let x of [199, 401]) {
    disc(x, 300, 74, metal);
    disc(x, 300, 70, ink);
    for (let j = 0; j < 60; j++)
      line(x, 300, (j * tau) / 60, 66, j % 5 ? 63 : 57, 1, ivory);
    text(x === 199 ? "60" : "30", x, 260, 16, ivory);
    text(x === 199 ? "SEC" : "MIN", x, 341, 13, ivory);
    line(
      x,
      300,
      tau * (x === 199 ? seconds / 60 : Math.floor(value / 60) / 30),
      -12,
      56,
      3,
      ivory
    );
    disc(x, 300, 5, gold);
  }
  line(300, 300, -0.74, 0, 109, 10, gold);
  line(300, 300, 0.95, 0, 155, 7, gold);
  line(300, 300, (tau * Math.floor(value * 5)) / 300, -48, 210, 3, "#c22f27");
  disc(300, 300, 10, metal);
  if (blind) {
    disc(300, 300, 223, ink);
    text(say("10 seconds", "10 secondes"), 300, 314, 44, ivory);
  }
}
// Use the same row layout for the printed map, live position and hit testing.
const rowHeight = 456 / (directoryOrder.length / 2);
const mapTop = 48;
export function mapDestination(u: number, v: number) {
  if (v > 0.9) return shops.length;
  if (u >= 0.32 && u <= 0.68) return;
  const row = Math.floor((v * 640 - mapTop) / rowHeight);
  return directoryOrder[row * 2 + Number(u > 0.5)]?.i;
}
export function plan(
  c: C,
  x: number,
  z: number,
  goal: number,
  paper: boolean,
  apps: number[]
) {
  const playerZ = z;
  const ink = paper ? "#244264" : "#eaf8ff",
    path = paper ? "#2456b3" : "#79ffc8";
  c.fillStyle = paper ? "#f7e9bf" : "#132532";
  c.fillRect(0, 0, 500, 640);
  const X = (x: number) => 250 + x * 32,
    Z = (z: number) => mapTop + rowHeight * (0.5 + (z - directoryOrder[0].z) / 6);
  function line(points: number[][], color: string, w: number) {
    c.beginPath();
    for (const [x, z] of points) c.lineTo(X(x), Z(z));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function text(v: string, x: number, y: number, size: number, col = ink) {
    c.textAlign = "center";
    c.font = "bold " + size + "px " + (paper ? "Georgia" : "Arial");
    c.fillStyle = col;
    c.fillText(v, x, y, 148);
  }
  text(say("↑  SUBWAY", "↑  MÉTRO"), 250, 28, 21);
  for (const s of shops) {
    const u = s.side === 1 ? 344 : 6,
      y = Z(s.z);
    c.fillStyle = apps.includes(s.i) ? "#858686" : s.color;
    c.fillRect(u, y - rowHeight / 2 + 2, 150, rowHeight - 4);
    text(s.mark, u + 75, y - 11, 21, "#182336");
    text(shopName(s.i), u + 75, y + 7, 17, "#182336");
    text(appName(s.i), u + 75, y + 24, 14, "#182336");
  }
  line(
    [
      [-1.95, 7.6],
      [-1, 7.1],
    ],
    ink,
    10
  );
  text(say("Directory", "Répertoire"), 78, 540, 18);
  text(say("Shortcut", "Raccourci"), 80, 595, 21, path);
  line(
    [
      [-3.5, 9.32],
      [-2.5, 8.8],
      [-2.5, 6.6],
      [-1.4, 6.38],
    ],
    path,
    3
  );
  text(say("BUS STOP", "AUTOBUS"), 250, 624, 23);
  const s = shops[goal],
    end = s ? s.z : 11.62,
    side = s ? s.side * 2.55 : 0;
  const start = Math.max(-2.53, Math.min(2.53, x));
  const room = shops.find((a) => Math.abs(z - a.z) < 2.6 && x * a.side > 2.78);
  const points = room
    ? [
        [x, z],
        [x, room.z],
        [start, room.z],
      ]
    : [
        [x, z],
        [start, z],
      ];
  if (room) z = room.z;
  if (
    (z > 8 && side < 0) ||
    (z < 6.8 && !s && x < 0) ||
    (x < -2.25 && z > 6.2 && z < 8.3)
  ) {
    if (end < 7) {
      if (z > 8) points.push([-2.51, Math.min(8.55, z)]);
      points.push([-2.51, 6.55], [-1.31, 6.36], [-1.31, end]);
    } else {
      if (z < 6.3) points.push([-1.32, z], [-1.32, 6.4]);
      points.push([-2.51, Math.max(z, 6.6)], [-2.51, 8.6]);
    }
  } else if (s && z === end) points.push([side, end]);
  else points.push([0, z], [0, end]);
  points.push([side, end]);
  if (paper) {
    c.setLineDash([9, 4]);
    line(
      [
        [-2.6, -8],
        [-0.35, -8],
        [-0.35, 11.4],
        [0, 11.4],
      ],
      "#436fb4",
      3
    );
    c.setLineDash([]);
  }
  line(points, path, 6);
  for (const [u, v, col] of [
    [side, end, path],
    [x, playerZ, "#e64037"],
  ] as const) {
    c.beginPath();
    c.arc(X(u), Z(v), 11, 0, tau);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = "white";
    c.lineWidth = 3;
    c.stroke();
  }
  if (paper)
    for (let j = 1; j < 3; j++) {
      let g = c.createLinearGradient(j * 166 - 33, 0, j * 166 + 22, 0);
      g.addColorStop(0, "transparent");
      g.addColorStop(0.59, "#68412335");
      g.addColorStop(0.6, "#ffffff80");
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(j * 166 - 33, 0, 55, 640);
    }
}
