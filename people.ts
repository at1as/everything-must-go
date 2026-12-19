import * as T from "three";
import { shops } from "./data";

// Local stage marks, facing, coat, trim, complexion, hair, stature.
const cast: [number, number, number, string, string, string, string, number][] =
  [
    [-0.96, -1.45, 0.65, "#ce412c", "#ffdf82", "#9c5338", "#351f32", 0.96],
    [0.42, -1.59, -2.72, "#50388b", "#6bffdc", "#df9260", "#1f1934", 0.92],
    [-0.98, -1.28, 0.43, "#27699d", "#ffe493", "#ffd09d", "#ae451b", 0.91],
    [-1.06, -1.35, 0.47, "#c78027", "#284773", "#ad6845", "#322130", 1.04],
    [0.78, -1.55, -0.45, "#cf443f", "#f8dc7b", "#a35e39", "#321d28", 1],
    [-1.22, -1.44, 0.86, "#21748a", "#ffbf37", "#ffc38c", "#421e22", 1.02],
    [-1, -1.35, 0.42, "#963859", "#9bd1c1", "#f1ac81", "#52404b", 0.94],
    [1, -1.43, -0.43, "#24588c", "#ff5243", "#955134", "#241832", 1.02],
    [-1.07, -1.32, 0.46, "#397055", "#ffca65", "#ffc192", "#ad9d88", 1],
    [-1.55, -1.57, 1.28, "#346399", "#ffc243", "#de9066", "#322632", 0.97],
    [-0.94, -1.42, 0.54, "#127776", "#ff9457", "#ffbc91", "#a53d25", 0.95],
    [-0.96, -1.39, 0.48, "#8a294a", "#f5ca79", "#bb7049", "#372333", 1.01],
    [-0.22, -1.77, -0.79, "#cf3846", "#fff0bd", "#b16544", "#301927", 0.94],
  ];
const round = new T.SphereGeometry(0.5, 12, 9),
  block = new T.BoxGeometry();
const navy = "#211c30",
  cream = "#fff1c7";
export function stage(parent: T.Group, i: number) {
  const actors = (i === 5 ? [5, 12] : [i]).map((id) => {
    const [x, z, yaw, coat, trim, skin, hair, size] = cast[id];
    const root = new T.Group();
    parent.add(root);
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
      mesh.frustumCulled = false;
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
      mesh.setColorAt(nodes.length, new T.Color(col));
      nodes.push(n);
      return n;
    };
    const rig = new T.Group(),
      seated = i === 9,
      hip = seated ? 0.95 : 0.79;
    const body = joint(rig, 0, hip, 0),
      head = joint(body, 0, 0.78, 0);
    const broad = [1, 3, 8, 11].includes(id) ? 0.58 : 0.49;
    shape(rig, 0, 0.009, 0, 0.83, 0.014, 0.53, "#392634");
    for (const side of [-1, 1]) {
      const u = side * 0.139;
      shape(
        rig,
        u,
        0.11,
        seated ? 0.44 : 0.055 + u * 0.42,
        0.225,
        0.19,
        0.37,
        navy
      );
      shape(
        rig,
        u,
        0.055,
        seated ? 0.44 : 0.055 + u * 0.42,
        0.222,
        0.064,
        0.33,
        "#533536",
        1
      );
      shape(
        rig,
        u,
        0.46,
        seated ? 0.38 : u * 0.2,
        0.218,
        seated ? 0.91 : 0.83,
        0.24,
        "#263456",
        1
      );
      if (seated) shape(rig, u, 0.91, 0.2, 0.22, 0.2, 0.56, "#263456", 1);
    }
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
    if ([0, 6, 11].includes(id)) {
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
    for (const side of [-1, 1]) {
      shape(head, side * 0.21, 0, 0, 0.089, 0.133, 0.096, skin);
      shape(head, side * 0.085, 0.004, 0.202, 0.038, 0.056, 0.023, navy);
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
      if ([3, 6, 8].includes(id)) {
        shape(head, side * 0.091, 0, 0.206, 0.149, 0.135, 0.027, navy);
        shape(head, side * 0.091, 0, 0.22, 0.116, 0.102, 0.019, "#82acb0");
      }
    }
    shape(head, 0, -0.04, 0.211, 0.079, 0.064, 0.075, skin);
    shape(head, 0.01, -0.103, 0.197, 0.073, 0.017, 0.014, "#812f34");
    if ([0, 4, 12].includes(id)) {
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
    if (i === 4) {
      shape(prop, 0, 0.172, 0, 0.42, 0.42, 0.043, navy);
      shape(prop, 0, 0.172, 0.023, 0.151, 0.151, 0.012, trim);
    } else if (i === 9) {
      item(0, 0.095, 0, 0.018, 0.26, 0.019, cream);
      item(0, 0.225, 0, 0.084, 0.048, 0.066, trim);
      shape(body, -0.19, 0.32, 0.421, 0.27, 0.135, 0.24, "#ed4532");
      shape(body, -0.19, 0.38, 0.421, 0.28, 0.05, 0.25, cream);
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
          shape(prop, 0.017, 0.17, 0.052, 0.078, 0.078, 0.012, cream);
          item(0, 0.09, 0.061, w * 0.88, 0.041, 0.01, coat);
          item(0, 0.242, 0.047, w * 0.8, 0.021, 0.012, cream);
        }
        if (i === 6 || i === 0) item(0, 0.113, 0.047, 0.014, h, 0.016, coat);
      }
    }
    for (const { mesh, nodes } of parts) mesh.count = nodes.length;
    // Leave a clear line to the tapes, albums and joystick as the player approaches.
    // Moving past a display should never dismiss the whole vignette.
    const sideStep =
      ({ 1: 0.38, 4: 0.26, 5: -0.55, 12: -0.83 } as Record<number, number>)[
        id
      ] ?? 0;
    return (time: number, q: number, camera: T.Vector3) => {
      const shop = shops[i];
      const step =
        T.MathUtils.smoothstep(camera.x * shop.side, 2.15, 3.95) *
        (1 - T.MathUtils.smoothstep(Math.abs(camera.z - shop.z), 2.5, 3.3));
      root.position.x = x + sideStep * step;
      const near = Math.hypot(
        camera.z - shop.z - root.position.x * shop.side,
        camera.x - shop.side * (3.25 - z)
      );
      const alpha =
        (1 -
          T.MathUtils.smoothstep(
            q,
            id === 12 ? 0.075 : 0.015,
            id === 12 ? 0.21 : 0.155
          )) *
        T.MathUtils.smoothstep(near, 0.38, 0.77);
      root.visible = alpha > 0;
      if (!root.visible) return;
      mat.opacity = alpha;
      mat.transparent = alpha < 1;
      const t = time + [2, 1, 3, 0, 2, 1, 2, 1, 0, 1, 2, 3, 1][id];
      const pulse = (period: number, phase = 0) =>
        T.MathUtils.smoothstep(
          Math.sin((t * 6.283) / period + phase),
          -0.28,
          0.87
        );
      const gesture = pulse(
        [7, 2, 4, 5, 6, 5, 8, 4, 6, 4, 5, 6, 5][id],
        id === 12 ? Math.PI : 0
      );
      const lift =
        [
          0.52, 0.04, 0.95, 0.67, 1.27, 0.84, 0.34, 0.25, 0.51, 0.77, 0.61,
          0.59,
        ][i] * gesture;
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
      }
      arms.forEach(({ shoulder, elbow }, k) => {
        const active = k === (id === 12 || id === 4 ? 0 : 1);
        const both = [0, 6, 7, 8].includes(i);
        shoulder.rotation.z = (k ? 1 : -1) * 0.145;
        shoulder.rotation.y =
          (k ? -1 : 1) * (both ? 0.49 : i === 9 ? 0.53 : 0.22);
        shoulder.rotation.x = active || both ? 0.42 + lift * 0.6 : 0.16;
        elbow.rotation.x = active || both ? 1.21 + lift * 0.57 : 0.36;
        if (i === 9) {
          shoulder.rotation.x = active ? 0.58 + 0.42 * gesture : 0.48;
          elbow.rotation.x = active ? 1.05 + 1.07 * gesture : 1.21;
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

        shoulder.rotation.x *= -1;
        elbow.rotation.x *= -1;
        if (active) {
          prop.rotation.x = -shoulder.rotation.x - elbow.rotation.x - 0.12;
          prop.rotation.y = (id === 12 || id === 4 ? 1 : -1) * 0.47;
          prop.rotation.z = 0.14 * gesture;
        }
      });
      rig.updateMatrixWorld();
      for (const { mesh, nodes } of parts) {
        nodes.forEach((n, k) => mesh.setMatrixAt(k, n.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
  });
  return (time: number, q: number, camera: T.Vector3) => {
    for (const act of actors) act(time, q, camera);
  };
}
