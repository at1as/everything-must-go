import * as T from "three";
import { covers } from "./art";
import { jackets } from "./nord";
import { say } from "./language";
import { coats } from "./snow";
import { shops } from "./data";

// Local stage marks, facing, coat, trim, complexion, hair, stature.
const cast: [number, number, number, string, string, string, string, number][] =
  [
    [-0.96, -1.45, 0.65, "#ce412c", "#ffdf82", "#9c5338", "#351f32", 0.96],
    [0.42, -1.59, -2.72, "#50388b", "#6bffdc", "#df9260", "#1f1934", 0.92],
    [-0.98, -1.28, 0.43, "#27699d", "#ffe493", "#ffd09d", "#ae451b", 0.91],
    [-1.06, -1.35, 0.47, "#c78027", "#284773", "#ad6845", "#322130", 1.04],
    [0.78, -1.55, -0.45, "#cf443f", "#f8dc7b", "#a35e39", "#321d28", 1],
    [-0.9, -1.44, 0.82, "#21748a", "#ffbf37", "#ffc38c", "#421e22", 1.02],
    [-1, -1.35, 0.42, "#963859", "#9bd1c1", "#f1ac81", "#52404b", 0.94],
    [1, -1.43, -0.43, "#24588c", "#ff5243", "#955134", "#241832", 1.02],
    [-1.07, -1.32, 0.46, "#397055", "#ffca65", "#ffc192", "#ad9d88", 1],
    [-1.55, -1.57, 1.28, "#346399", "#ffc243", "#de9066", "#322632", 0.97],
    [-0.94, -1.42, 0.54, "#127776", "#ff9457", "#ffbc91", "#a53d25", 0.95],
    [-0.96, -1.39, 0.48, "#8a294a", "#f5ca79", "#bb7049", "#372333", 1.01],
    [0.32, -1.67, -0.7, "#cf3846", "#fff0bd", "#b16544", "#301927", 0.94],
    [-0.57, -1.57, 0.5, "#bc317c", "#71f5de", "#8e482e", "#20192a", 1],
    [0.63, -1.48, -0.6, "#205c86", "#ffc037", "#fab17a", "#d6c0a1", 0.96],
    [-0.72, -1.51, 0.52, "#21497c", "#ffbc42", "#ae6242", "#311832", 1.04],
    [0.69, -1.47, -0.59, "#ae2540", "#ffe8bd", "#ffbb80", "#3d212f", 0.97],
  ];
// A small observation for each regular, including the two sides of the
// argument at the video store. These never intercept a click or a key.
const regulars = [
  [
    "Aline",
    "She’s circled the same hotel as last winter.",
    "Elle a encerclé le même hôtel que l’hiver passé.",
  ],
  ["Vince", "He brakes with his foot, too.", "Il freine aussi avec son pied."],
  [
    "Kim",
    "She always saves the silly one for her dad.",
    "Elle garde toujours la grimace pour son père.",
  ],
  [
    "Marcel",
    "He sets every watch five minutes fast.",
    "Il avance toutes ses montres de cinq minutes.",
  ],
  [
    "Nadia",
    "She’s taping the slow songs for the drive to Québec City.",
    "Elle enregistre des chansons douces pour la route jusqu’à Québec.",
  ],
  [
    "Rémi",
    "That’s his mother driving the bus in the last scene.",
    "C’est sa mère qui conduit l’autobus dans la dernière scène.",
  ],
  [
    "Lou",
    "She left a transfer in here as a bookmark.",
    "Elle a laissé une correspondance ici comme signet.",
  ],
  [
    "Jules",
    "The parcel rattles. It’s a tin of maple candies.",
    "Ça brasse dans le colis. C’est une boîte de bonbons à l’érable.",
  ],
  [
    "Paul",
    "His grandson made the sports page. He’s buying six copies.",
    "Son petit-fils est dans le cahier des sports. Il en achète six.",
  ],
  [
    "Luc",
    "He’s saving the last cheese curd for his sister.",
    "Il garde le dernier grain de fromage pour sa sœur.",
  ],
  [
    "Sam",
    "He’s checking if it’ll run on the computer at the library.",
    "Il vérifie si le jeu va rouler sur l’ordi de la bibliothèque.",
  ],
  [
    "Diane",
    "Every Friday, she deposits her tips from Rita’s.",
    "Chaque vendredi, elle dépose ses pourboires de chez Rita.",
  ],
  [
    "Mina",
    "She says they’ve seen the bus movie three Fridays in a row.",
    "D’après elle, ils ont vu le film d’autobus trois vendredis de suite.",
  ],
  [
    "Sacha",
    "That’s his sister’s band on the demo tape.",
    "Sur la cassette de démo, c’est le groupe de sa sœur.",
  ],
  [
    "Odette",
    "She can tell a McIntosh by the smell alone.",
    "Elle reconnaît une McIntosh juste à l’odeur.",
  ],
  ["Félix", "He’s carrying two tickets and one big popcorn.", "Il a deux billets et un gros maïs soufflé."],
  ["Inès", "She sews a little star inside every pocket.", "Elle coud une petite étoile dans chaque poche."],
];
// Character 12 is Mina. Shop numbers and cast numbers diverge here.
const customers = [[0], [1], [2], [3], [4], [5, 12], [6], [7], [8], [9], [10], [11], [13], [14], [15], [16]];
export const names = (i: number) => customers[i].map(id => regulars[id][0]).join(" & ");
export const doorwayMark = 0.49;
export const recommendation = (id: number) => (id === 12 ? 4 : 0);
export function observation(id: number) {
  const [name, en, fr] = regulars[id];
  return "<b>" + name + "</b>　" + say(en, fr);
}

const round = new T.SphereGeometry(0.5, 12, 9),
  distant = new T.SphereGeometry(0.5, 6, 4),
  block = new T.BoxGeometry();
const navy = "#211c30",
  cream = "#fff1c7";
export function stage(i: number) {
  const group = new T.Group();
  const fabric: [T.InstancedMesh, number, boolean][] = [];
  let aisle = 0;
  let greeting = -Infinity;
  const figures = new Map<number, T.Group>();
  const actors = customers[i].map((id) => {
    const [x, z, yaw, coat, trim, skin, hair, size] = cast[id];
    const root = new T.Group();
    figures.set(id, root);
    group.add(root);
    root.position.set(x, 0.022, z);
    root.rotation.y = yaw;
    root.scale.setScalar(size);
    const mat = new T.MeshStandardMaterial({
      roughness: 0.9,
      emissive: 0x100910,
    });
    // Bake the joint hierarchy to two draw calls, including clothes and props.
    const parts = [round, block].map((geo) => {
      const mesh = new T.InstancedMesh(geo, mat, 96);
      root.add(mesh);
      // The instance transforms change on every pose. A fixed local bound
      // contains the hat, waving arms, paper, booth strip and boots.
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1.03, 0), 1.37);
      return { mesh, nodes: [] as T.Object3D[] };
    });
    const joint = (p: T.Object3D, x: number, y: number, z: number) => {
      const n = new T.Object3D();
      p.add(n);
      n.position.set(x, y, z);
      return n;
    };
    const shape = (
      p: T.Object3D,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      col: string,
      square = 0
    ) => {
      const n = joint(p, x, y, z);
      n.scale.set(w, h, d);
      const { mesh, nodes } = parts[square];
      if (i === 15 && (col === coat || col === trim)) fabric.push([mesh, nodes.length, col === trim]);
      mesh.setColorAt(nodes.length, new T.Color(col));
      nodes.push(n);
      return n;
    };
    const rig = new T.Group(), seated = i === 9;
    const body = joint(rig, 0, 0.79, 0),
      head = joint(body, 0, 0.78, 0);
    const broad = [1, 3, 8, 11, 13].includes(id) ? 0.58 : 0.49;
    const shadow = shape(rig, 0, 0.009, 0, 0.79, 0.014, 0.52, "#392634");
    const legs = [-1, 1].map(side => {
      const u = side * 0.139;
      const foot = joint(rig, u, 0, 0);
      shape(foot, 0, 0.11, 0.055, 0.225, 0.19, 0.37, navy);
      shape(foot, 0, 0.055, 0.055, 0.222, 0.064, 0.33, "#533536", 1);
      const leg = shape(rig, u, 0.46, 0, 0.218, 0.83, 0.24, "#263456", 1);
      const thigh = seated ? shape(rig, u, 0.91, 0.2, 0.22, 0.2, 0.56, "#263456", 1) : null;
      return { side, foot, leg, thigh };
    });
    shape(body, 0, 0.255, 0, broad, 0.68, 0.385, coat);
    for (let j = 0; j < 4; j++)
      shape(
        body,
        0,
        0.036 + j * 0.13,
        0,
        broad + 0.036 - j * 0.008,
        0.25,
        0.411,
        coat
      );
    shape(body, 0, 0.24, 0.21, 0.022, 0.47, 0.016, trim, 1);
    shape(body, 0, 0.545, 0, 0.51, 0.178, 0.444, trim);
    if ([0, 6, 11, 14].includes(id)) {
      shape(body, 0, -0.04, 0, 0.59, 0.41, 0.44, coat);
      for (let j = 0; j < 4; j++)
        shape(body, 0, 0.36 - j * 0.12, 0.224, 0.046, 0.046, 0.024, cream);
    }
    if (id === 1 || id === 10) {
      shape(body, 0, 0.32, -0.223, 0.46, 0.62, 0.26, navy);
      shape(body, 0, 0.22, -0.356, 0.36, 0.26, 0.079, coat);
      shape(body, 0, 0.26, -0.401, 0.155, 0.026, 0.02, trim, 1);
      for (const side of [-1, 1])
        shape(body, side * 0.16, 0.31, 0.126, 0.073, 0.51, 0.145, navy);
    }
    if (id === 3 || id === 8)
      shape(head, 0, -0.078, 0.2, 0.172, 0.046, 0.037, hair);
    if (id === 2)
      for (const side of [-1, 1])
        shape(head, side * 0.216, -0.094, -0.064, 0.133, 0.43, 0.14, hair);
    if (id % 2)
      shape(body, -0.116, 0.349, 0.213, 0.12, 0.38, 0.041, trim, 1).rotation.z =
        -0.23;
    shape(head, 0, 0, 0, 0.455, 0.48, 0.434, skin);
    shape(head, 0, 0.12, -0.045, 0.5, 0.356, 0.474, hair);
    shape(head, -0.085, 0.151, 0.139, 0.345, 0.138, 0.162, hair).rotation.z =
      0.36;
    const eyes: T.Object3D[] = [];
    for (const side of [-1, 1]) {
      shape(head, side * 0.21, 0, 0, 0.089, 0.133, 0.096, skin);
      eyes.push(
        shape(head, side * 0.085, 0.004, 0.202, 0.04, 0.057, 0.025, navy)
      );
      eyes.push(
        shape(
          head,
          side * 0.085 - 0.005,
          0.013,
          0.215,
          0.012,
          0.014,
          0.006,
          cream
        )
      );
      shape(
        head,
        side * 0.089,
        0.058,
        0.2,
        0.066,
        0.017,
        0.024,
        hair,
        1
      ).rotation.z = side * 0.16;
      if ([3, 6, 8, 14, 15].includes(id)) {
        shape(head, side * 0.091, 0, 0.206, 0.149, 0.135, 0.027, navy);
        shape(head, side * 0.091, 0, 0.22, 0.116, 0.102, 0.019, "#82acb0");
      }
    }
    shape(head, 0, -0.04, 0.211, 0.079, 0.064, 0.075, skin);
    shape(head, 0, -0.1, 0.197, 0.066, 0.014, 0.014, "#732a31");
    for (const side of [-1, 1])
      shape(
        head,
        side * 0.038,
        -0.094,
        0.193,
        0.031,
        0.013,
        0.013,
        "#732a31"
      ).rotation.z = side * 0.54;
    if ([0, 4, 12, 14, 16].includes(id)) {
      for (let k = 0; k < 12; k++)
        shape(
          head,
          Math.sin(k * 2.4) * 0.181,
          0.18 + Math.cos(k * 2.4) * 0.111,
          -0.07 + (k % 3) * 0.054,
          0.24,
          0.22,
          0.23,
          hair
        );
      shape(head, 0, 0.335, -0.074, 0.31, 0.26, 0.3, hair);
    } else if (id !== 3 && id !== 8) {
      shape(head, 0, 0.23, -0.016, 0.535, 0.312, 0.521, coat);
      shape(head, 0, 0.162, 0.006, 0.55, 0.147, 0.538, trim);
      if (id === 1 || id === 10)
        shape(head, 0, 0.15, 0.241, 0.41, 0.047, 0.285, trim);
      else shape(head, -0.055, 0.4, -0.04, 0.154, 0.163, 0.154, trim);
    }
    const arms = [-1, 1].map((side) => {
      const shoulder = joint(body, side * broad * 0.45, 0.44, 0);
      shape(shoulder, 0, -0.145, 0, 0.205, 0.475, 0.218, coat);
      const elbow = joint(shoulder, 0, -0.309, 0);
      shape(elbow, 0, -0.13, 0, 0.181, 0.406, 0.19, coat);
      shape(elbow, 0, -0.26, 0, 0.185, 0.096, 0.19, trim);
      const hand = joint(elbow, 0, -0.343, 0);
      shape(hand, 0, 0, 0, 0.15, 0.17, 0.158, skin);
      shape(hand, -side * 0.061, 0.012, 0.014, 0.062, 0.089, 0.073, skin);
      return { shoulder, elbow, hand };
    });
    const prop = joint(arms[id === 12 || id === 4 ? 0 : 1].hand, 0, 0, 0);
    const item = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: string
    ) => shape(prop, x, y, z, w, h, d, c, 1);
    let sleeve: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
    if (i === 4) {
      shape(prop, 0, 0.172, 0, 0.42, 0.42, 0.043, navy);
      shape(prop, 0, 0.172, 0.023, 0.151, 0.151, 0.012, trim);
    } else if (i === 9) {
      item(0, 0.095, 0, 0.018, 0.26, 0.019, cream);
      item(0, 0.225, 0, 0.084, 0.048, 0.066, trim);
      shape(body, -0.19, 0.32, 0.421, 0.27, 0.135, 0.24, "#ed4532");
      shape(body, -0.19, 0.38, 0.421, 0.28, 0.05, 0.25, cream);
    } else if (i === 14) {
      item(0, 0.091, 0, 0.24, 0.248, 0.203, "#c92f3c");
      for (let j = -2; j <= 2; j++)
        item(j * 0.048, 0.091, 0.104, 0.022, 0.246, 0.01, cream);
      for (let j = 0; j < 11; j++)
        shape(prop, (j % 4 - 1.5) * 0.056, 0.22 + 0.023 * Math.sin(j * 2),
          (Math.floor(j / 4) - 1) * 0.064, 0.084, 0.08, 0.079, j % 2 ? cream : trim);
    } else if (i === 15) {
      item(0, 0.01, 0, 0.33, 0.26, 0.14, "#fdc7dc");
      item(0, 0.06, 0.075, 0.33, 0.032, 0.01, "#8c274e");
      for (const side of [-1,1]) item(side * 0.084, 0.16, 0, 0.014, 0.12, 0.015, cream);
      item(0, 0.22, 0, 0.182, 0.017, 0.016, cream);
    } else if (i === 13) {
      shape(prop, 0, 0.101, 0, 0.19, 0.166, 0.18, "#e42d25");
      item(0, 0.193, 0, 0.012, 0.054, 0.012, "#4b271b");
      shape(prop, 0.034, 0.198, 0, 0.09, 0.035, 0.047, "#82a432");
    } else if (i === 12) {
      // Foam headphones and a clear cassette with two visible spools.
      for (const side of [-1, 1]) {
        shape(head, side * 0.248, 0.11, 0, 0.065, 0.47, 0.105, navy);
        shape(head, side * 0.254, 0, 0, 0.15, 0.25, 0.231, navy);
        shape(head, side * 0.299, 0, 0, 0.081, 0.17, 0.17, trim);
        item(side * 0.059, 0.088, 0.029, 0.04, 0.04, 0.01, cream);
      }
      item(0, 0.082, 0, 0.24, 0.15, 0.05, navy);
      item(0, 0.133, 0.03, 0.22, 0.026, 0.01, trim);
    } else if (i === 1) {
      shape(head, 0, 0.16, -0.02, 0.574, 0.157, 0.24, navy);
      for (const side of [-1, 1])
        shape(head, side * 0.246, 0, 0, 0.105, 0.234, 0.216, trim);
    } else if (i === 3) {
      shape(prop, 0, 0.06, 0, 0.19, 0.19, 0.09, navy);
      shape(prop, 0, 0.06, 0.05, 0.153, 0.153, 0.02, cream);
    } else {
      const w = [0.47, 0, 0.1, 0, 0, 0.19, 0.39, 0.32, 0.49, 0, 0.28, 0.19][i],
        h = i === 7 ? 0.21 : i === 11 ? 0.16 : 0.34;
      item(
        0,
        0.113,
        0,
        w,
        h,
        i === 7 ? 0.22 : 0.057,
        [5, 6, 10, 11].includes(i) ? navy : cream
      );
      if (i === 2) {
        for (let j = 0; j < 3; j++)
          item(0, j * 0.1 + 0.01, 0.034, 0.081, 0.083, 0.01, navy);
      } else if (i === 7) {
        item(0, 0.114, 0, 0.044, h + 0.01, 0.232, trim);
      } else {
        item(
          0,
          0.15,
          0.033,
          w * 0.88,
          h * 0.49,
          0.014,
          id === 12 ? "#ff643d" : i === 8 ? navy : trim
        );
        item(0, 0.045, 0.036, w * 0.74, 0.024, 0.014, coat);
        if (i === 8)
          for (let j = 0; j < 3; j++)
            item(0, 0.123 + j * 0.05, 0.046, 0.35, 0.012, 0.01, cream);
        if (i === 5 || i === 10) {
          sleeve = new T.Mesh(
            new T.PlaneGeometry(w * 0.955, h * 0.96),
            new T.MeshBasicMaterial({
              map: i === 10 ? jackets[0] : covers[recommendation(id)][0],
              transparent: true,
            })
          );
          sleeve.matrixAutoUpdate = false;
          root.add(sleeve);
        }
        if (i === 6 || i === 0) item(0, 0.113, 0.047, 0.014, h, 0.016, coat);
      }
    }
    for (const { mesh, nodes } of parts) mesh.count = nodes.length;
    // Leave a clear line to the tapes, albums and joystick as the player approaches.
    // Moving past a display should never dismiss the whole vignette.
    const sideStep =
      ({ 1: 0.38, 4: 0.26, 5: -0.47, 12: 1.23, 13: -1.31, 14: 1.24, 15: -1.36, 16: 1.41 } as Record<number, number>)[
        id
      ] ?? 0;
    let glance = 0;
    return (time: number, q: number, camera: T.Vector3, paired: boolean, studio = false, attention = -1, dt = 0,
      atDoorway = false, print = false) => {
      const shop = shops[i];
      const step =
        T.MathUtils.smoothstep(camera.x * shop.side, 2.24, 3.13) *
        (1 - T.MathUtils.smoothstep(Math.abs(camera.z - shop.z), 2.5, 3.3));
      // Keep both sides of the doorway clear. Each person has a different
      // mark in the concourse and passes through the opening on the way there.
      const walk = T.MathUtils.smoothstep(aisle, id === 12 ? 0.12 : 0, 1);
      const distance = [1.94, 1.34, 1.62, 1.96, 1.26, 1.03, 2.25, 1.31, 1.01, 1.69, 2.03, 1.04, 1.98, 1.39, 1.84, 1.55, 1.24][id];
      // Leave from the actual mark in the aisle. A final step toward the
      // métro finishes before the steel starts moving at q = 0.34.
      const leaving = dt < 0 ? 0 : T.MathUtils.smoothstep(q, 0, 0.22);
      const rest = atDoorway ? T.MathUtils.smoothstep(aisle, 0.34, doorwayMark) : 0;
      const stride = Math.max((1 - rest) * Math.sin(walk * Math.PI), Math.sin(leaving * Math.PI));
      const standing = seated ? T.MathUtils.smoothstep(walk, 0, 0.18) : 1;
      const turn = T.MathUtils.smoothstep(walk, 0.61, 1);
      const across = T.MathUtils.smoothstep(walk, 0, 0.36);
      const cycle = (walk * (id % 2 ? 6 : 7) + leaving * 2) * Math.PI;
      const atDoor = T.MathUtils.lerp(x, Math.sign(x) * (i === 5 ? 0.51 : 0.34), across);
      root.position.x = atDoor + sideStep * step + turn * (id === 12 ? 0.04 : id === 5 ? 0.42 : 0.44 * Math.sin(id * 2));
      root.position.z = T.MathUtils.lerp(z, 3.25 - distance, walk) -
        (i >= 12 ? 0.52 : id === 12 ? 0.38 : id === 5 ? 0.24 : 0) * step;
      root.rotation.y = yaw * (1 - across) + turn * shop.side *
        (id === 12 ? -0.02 : paired ? 0.66 : 1.12);
      root.position.x -= shop.side * leaving * (0.11 + turn * 0.56);
      root.position.z -= leaving * (1 - turn) * 0.33;
      root.rotation.y = T.MathUtils.lerp(root.rotation.y, -shop.side * 1.5, leaving * turn);
      const bounce = stride * Math.abs(Math.cos(cycle)) * 0.048;
      body.position.y = 0.79 + 0.16 * (1 - standing) + bounce;
      shadow.scale.y = 0.014 * standing;
      for (const {side, foot, leg, thigh} of legs) {
        foot.position.y = Math.max(0, side * Math.cos(cycle)) * stride * 0.14;
        foot.position.z = 0.38 * (1 - standing) + standing * side * (0.058 + 0.24 * Math.sin(cycle) * stride);
        leg.position.setY(0.46 + (bounce + foot.position.y) * 0.5);
        leg.position.z = foot.position.z * (1 - standing * 0.5);
        leg.scale.y = 0.91 - 0.08 * standing - foot.position.y;
        leg.rotation.x = -standing * Math.atan2(foot.position.z, 0.78);
        if (thigh) thigh.scale.z = 0.56 * (1 - standing);
      }
      if (studio) {
        root.position.set(i === 5 ? (id === 5 ? -0.3 : 0.3) : 0, seated ? -0.16 : 0, 0);
        root.rotation.y = id === 5 ? 0.19 : id === 12 ? -0.23 : 0.28 * Math.sin(id + 2);
        root.scale.setScalar(i === 5 ? 0.94 : 1);
      } else root.scale.setScalar(size);
      const near = Math.hypot(
        camera.z - shop.z - root.position.x * shop.side,
        camera.x - shop.side * (3.25 - root.position.z)
      );
      const alpha =
        (1 -
          T.MathUtils.smoothstep(q, turn ? 0.08 : id === 12 ? 0.075 : 0.015,
            turn || id === 12 ? 0.21 : 0.155)) *
        T.MathUtils.smoothstep(near, 0.38, 0.77);
      root.visible = alpha > 0;
      if (!root.visible) return;
      parts[0].mesh.geometry = !studio && near > 11 ? distant : round;
      mat.emissive.setRGB(0.006 + turn * 0.009, 0.003 + turn * 0.004, 0.006 + turn * 0.005);
      mat.opacity = alpha;
      mat.transparent = alpha < 1;
      const t = time + [2, 1, 3, 0, 2, 1, 2, 1, 0, 1, 2, 3, 1, 0, 2, 3, 1][id];
      const pulse = (period: number, phase = 0) =>
        T.MathUtils.smoothstep(
          Math.sin((t * 6.283) / period + phase),
          -0.28,
          0.87
        );
      const gesture = pulse(
        [7, 2, 4, 5, 6, 5, 8, 4, 6, 4, 5, 6, 5, 3, 6, 5, 7][id],
        id === 12 ? Math.PI : 0
      );
      // Keep the record, apple or VHS below the face while greeting the
      // player, including the still pose and the instant the postcard prints.
      const lift =
        [
          0.52, 0.04, 0.95, 0.67, 1.27, 0.84, 0.34, 0.25, 0.51, 0.77, 0.61,
          0.59, 0.72, 1.2, 0.49, 0.18,
        ][i] * gesture * (1 - rest * 0.92);
      body.rotation.z = 0;
      body.rotation.x =
        i === 1
          ? 0.23 + 0.08 * gesture
          : i === 9
            ? 0.11 + 0.12 * gesture
            : 0.048 * gesture;
      head.rotation.x =
        i === 4
          ? 0.32 - 0.63 * gesture
          : i === 1
            ? -0.22
            : 0.28 - 0.22 * gesture;
      head.rotation.y =
        i === 5
          ? (id === 12 ? -1 : 1) * (0.28 - 0.75 * gesture) +
            (id === 12 ? 0.32 * Math.sin(t * 12) * pulse(5) : 0)
          : 0.34 * Math.sin(0.71 * t + id) * pulse(8, id);
      head.rotation.z =
        i === 5 ? 0.17 * gesture : 0.07 * Math.sin(t * 1.44 + id);
      // The poses follow the task at hand, with pauses between gestures.
      switch (i) {
        case 0:
          head.rotation.y = 0.65 * (pulse(7, 1) - 0.5);
          break;
        case 1:
          head.rotation.y = 0.15 * Math.sin(t * 4);
          break;
        case 2:
          head.rotation.z = -0.34 * gesture;
          break;
        case 3:
          head.rotation.x = 0.31 + 0.27 * gesture;
          break;
        case 6:
          head.rotation.y = 0.24 * Math.sin(t * 2) * gesture;
          head.rotation.x = 0.38;
          break;
        case 7:
          body.rotation.z = 0.15 * gesture;
          break;
        case 8:
          head.rotation.x = 0.45 - 0.56 * gesture;
          break;
        case 9:
          head.rotation.x = 0.32 - 0.31 * gesture;
          break;
        case 10:
          head.rotation.y = -0.73 * gesture;
          break;
        case 11:
          head.rotation.y = 0.67 * gesture;
          head.rotation.x = 0.47 - 0.64 * gesture;
          break;
        case 12:
          head.rotation.x = 0.14 + 0.13 * Math.sin(t * 8);
          body.rotation.z = 0.077 * Math.sin(t * 4);
          break;
        case 14:
          head.rotation.x = -0.08 + 0.29 * gesture;
          head.rotation.y = 0.25 * Math.sin(0.61*t);
          break;
        case 15:
          head.rotation.y = -0.4 * gesture;
          body.rotation.y = 0.23 * gesture;
          break;
        case 13:
          head.rotation.x = 0.32 - 0.21 * gesture;
          head.rotation.y = 0.29 * gesture;
          break;
      }
      // On reopening, turn towards the door, nod and wave with a free hand.
      const age = print && atDoorway ? 0.84 : Math.min(2, time - greeting - (id === 12 ? 0.25 : 0));
      const hello =
        T.MathUtils.smoothstep(age, 0, 0.38) *
        (1 - T.MathUtils.smoothstep(age, 1.24, 1.72));
      head.rotation.y += hello * (-root.rotation.y * 0.88 - head.rotation.y);
      head.rotation.x +=
        hello * (0.11 + 0.15 * Math.sin(age * 8) - head.rotation.x);
      // Partners take turns. Without a reply the person looks up the hall.
      if (turn) {
        const reply = paired ? T.MathUtils.smoothstep(shop.side * Math.sin(time * 1.18 + shop.z), -0.1, 0.65) : 0;
        head.rotation.y += turn * (shop.side * (paired ? 0.62 : 1.34) - root.rotation.y
          + 0.22 * Math.sin(1.8 * t) - head.rotation.y);
        head.rotation.x += turn * (0.06 + 0.15 * reply * Math.sin(t * 6) - head.rotation.x);
        body.rotation.z += 0.055 * turn * reply;
      }
      if (rest) {
        const face = -Math.atan2(root.position.x, 4);
        head.rotation.y = T.MathUtils.lerp(head.rotation.y, face + 0.07 * Math.sin(t * 1.7), rest * 0.92);
        head.rotation.x *= 1 - 0.8 * rest;
        body.rotation.x *= 1 - rest;
      }
      // Respond when someone lingers over a face. Turn only as far as
      // the neck allows, in the person's local space.
      if (!print) glance = dt < 0 || q ? 0 : T.MathUtils.damp(glance, Number(attention === id), 5, dt);
      if (!print && glance > 0.005) {
        const toDoor = Math.atan2(shop.side * (camera.z - shop.z) - root.position.x,
          3.25 - shop.side * camera.x - root.position.z);
        const turnTo = T.MathUtils.clamp(toDoor - root.rotation.y, -1.21, 1.21);
        head.rotation.y = T.MathUtils.lerp(head.rotation.y, turnTo, glance);
        head.rotation.x *= 1 - glance;
      }
      if (studio) {
        head.rotation.set(0.02, -root.rotation.y * 0.85, i === 5 ? (id === 5 ? -0.18 : 0.21) : 0.15 * Math.sin(id * 3.7));
      }
      const blink = !studio && !print && Math.sin(t * 1.61 + id) > 0.998;
      eyes.forEach((eye, k) => {
        eye.visible = !blink || k % 2 === 0;
        if (k % 2 === 0) eye.scale.y = blink ? 0.007 : 0.057;
      });
      arms.forEach(({ shoulder, elbow }, k) => {
        const active = k === (id === 12 || id === 4 ? 0 : 1);
        const both = [0, 6, 7, 8].includes(i);
        shoulder.rotation.z = (k ? 1 : -1) * 0.145;
        shoulder.rotation.y =
          (k ? -1 : 1) * (both ? 0.49 : i === 9 ? 0.53 : 0.22);
        shoulder.rotation.x = active || both ? 0.42 + lift * 0.6 : 0.16;
        elbow.rotation.x = active || both ? 1.21 + lift * 0.57 : 0.36;
        if (i === 9) {
          shoulder.rotation.x = active ? 0.58 + 0.42 * gesture * (1 - rest) : 0.48;
          elbow.rotation.x = active ? 1.05 + 1.07 * gesture * (1 - rest) : 1.21;
        }
        if (i === 2 && active)
          shoulder.rotation.z += 0.2 * Math.sin(t * 10) * gesture;
        if (i === 3 && !active) {
          shoulder.rotation.x = 0.55;
          elbow.rotation.x = 1.25;
          shoulder.rotation.y = 0.76;
        }
        if (i === 11 && !active) elbow.rotation.x += gesture * 0.75;
        if (i === 1) {
          shoulder.rotation.x = 1.16 + 0.07 * gesture;
          elbow.rotation.x = 1.24 + (k ? 0.09 * Math.sin(8 * t) : 0);
        }

        if (!active && !both && i !== 1 && i !== 9 && hello) {
          const side = k ? 1 : -1;
          shoulder.rotation.z += side * hello * 0.94;
          shoulder.rotation.y *= 1 - hello;
          shoulder.rotation.x += (1.34 - shoulder.rotation.x) * hello;
          elbow.rotation.x +=
            (1.69 + 0.24 * Math.sin(age * 14) - elbow.rotation.x) * hello;
        }
        if (studio) {
          shoulder.rotation.x = active ? 0.61 : 0.08;
          shoulder.rotation.z = (k ? 1 : -1) * 0.21;
          elbow.rotation.x = active ? 1.39 : 0.18;
        } else if (!active && !both) {
          shoulder.rotation.x += 0.36 * stride * Math.sin(cycle);
        }
        shoulder.rotation.x *= -1;
        elbow.rotation.x *= -1;
        if (active) {
          prop.rotation.x = -shoulder.rotation.x - elbow.rotation.x - 0.12;
          prop.rotation.y = (id === 12 || id === 4 ? 1 : -1) * 0.47;
          prop.rotation.z = 0.14 * gesture;
        }
      });
      rig.updateMatrixWorld();
      if (sleeve) {
        sleeve.visible = !studio;
        sleeve.matrix
          .makeTranslation(0, 0.113, 0.053)
          .premultiply(prop.matrixWorld);
        sleeve.matrixWorldNeedsUpdate = true;
        sleeve.material.opacity = alpha;
      }
      for (const { mesh, nodes } of parts) {
        nodes.forEach((n, k) => mesh.setMatrixAt(k, n.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
  });
  const probe = new T.Vector3();
  return {
    group,
    wear(j: number) {
      const {color, trim} = coats[j];
      for (const [mesh, slot, edging] of fabric) {
        mesh.setColorAt(slot, new T.Color(edging ? trim : color));
        mesh.instanceColor!.needsUpdate = true;
      }
    },
    pose() {
      for (const act of actors) act(1, 0, probe, false, true);
      return group;
    },
    animate(time: number, q: number, camera: T.Vector3, dt: number, gather: number, paired: boolean, attention: number, print: boolean) {
      const before = aisle;
      if (q >= 0.22) aisle = 0;
      else if (dt < 0 || print) aisle = gather;
      else if (!q) aisle += T.MathUtils.clamp(gather - aisle, -dt * 0.94, dt * 0.63);
      group.visible = q < 0.22 && Math.abs(camera.z - shops[i].z) < 34;
      if (group.visible)
        for (const act of actors)
          act(time, q, camera, paired, false, attention, dt, gather === doorwayMark, print);
      if (print) aisle = before;
    },
    greet(time: number) {
      greeting = time;
      if (time === -Infinity) aisle = 0;
    },
    notice(ray: T.Ray) {
      if (!group.visible) return -1;
      for (const [id, root] of figures) {
        if (!root.visible) continue;
        root.getWorldPosition(probe);
        for (const y of [1.55, 1.22, 0.94]) {
          probe.y = (y + (i === 9 ? 0.16 : 0)) * root.scale.x;
          if (ray.distanceSqToPoint(probe) < 0.082) return id;
        }
      }
      return -1;
    },
  };
}
