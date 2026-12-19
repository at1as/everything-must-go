import { activity, appName, language, say, shopName } from "./language";
import { directoryOrder, shops, tour, type State } from "./data";
import { cam, signPoint } from "./world";

const el = (id: string) => document.getElementById(id)!;
const hud = el("walk"),
  controls = el("controls"),
  pocket = el("pocket"),
  status = el("status"),
  flyer = el("flyer");
const button = (id: string, label: string, cl = "") =>
  '<button data-id="' + id + '" class="' + cl + '">' + label + "</button>";

export function slots(
  s: State,
  compact = false,
  removing = false,
  story = false
) {
  return (
    '<div class="slots">' +
    directoryOrder
      .map(({ i, color, mark }) => {
        const name = shopName(i);
        const app = appName(i);
        const installed = s.apps.includes(i);
        const label = installed
          ? removing
            ? say("Uninstall ", "Désinstaller ") + app
            : say("Open ", "Ouvrir ") + app
          : story
            ? say("Get ", "Obtenir ") + app
            : say("Walk to ", "Aller à ") + name;
        return (
          "<button " +
          (removing && !installed ? "disabled" : "") +
          ' data-slot="' +
          i +
          '" title="' +
          label +
          '" aria-label="' +
          label +
          '" data-id="' +
          (installed ? (removing ? "remove" : "app") : "visit") +
          i +
          '" class="' +
          (installed ? "installed" : "vacant") +
          '" style="--tint:' +
          color +
          '"><i>' +
          mark +
          "</i>" +
          (compact
            ? ""
            : "<span>" +
              (installed ? (removing ? "− " : "") + app : name) +
              "</span>") +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}

type Pose = { x: number; z: number; yaw: number; pitch: number };
type Step = Pose & { duration: number };
const pos = cam.position;
const wrap = (r: number) => Math.atan2(Math.sin(r), Math.cos(r));
const smooth = (x: number) => x * x * (3 - 2 * x);
export const outside = (i: number): Pose => {
  const { side, z } = shops[i];
  // Frame the entire fascia with breathing room on the phone side.
  return {
    x: -side * Math.min(2.14, Math.max(0.75, 4.9 / cam.aspect - 2.35)),
    z: z + 0.68,
    yaw: -side * 1.4 - 0.067,
    pitch: 0.032,
  };
};
export const entrance: Pose = { x: 0, z: 10.48, yaw: 0, pitch: -0.045 };
export function place(p: Pose) {
  pos.set(p.x, 1.58, p.z);
  cam.rotation.set(p.pitch, p.yaw, 0, "YXZ");
}
function pose(): Pose {
  return { x: pos.x, z: pos.z, yaw: cam.rotation.y, pitch: cam.rotation.x };
}
export function insideShop() {
  return (
    shops.find(
      ({ z, side }) => pos.x * side > 2.66 && Math.abs(pos.z - z) < 2.58
    )?.i ?? -1
  );
}
export function closest(yaw: number) {
  const i = insideShop();
  if (i >= 0) return i;
  let score = Infinity,
    near = -1;
  for (const shop of shops) {
    const x = shop.side * 3.2 - pos.x,
      z = shop.z - pos.z;
    const dist = Math.hypot(x, z),
      facing = -(x * Math.sin(yaw) + z * Math.cos(yaw)) / dist;
    const cost = dist - 4.1 * facing;
    if (cost < score && facing > 0.08 && Math.abs(z) < 5.45) {
      near = shop.i;
      score = cost;
    }
  }
  return near;
}

let focus = 5,
  staged = true,
  overview = false,
  automatic: Step[] = [],
  from: Pose,
  elapsed = 0,
  arrived: (() => void) | undefined,
  previous = "",
  phoneState = "",
  visited = false;
let flight: {
  id: number;
  install: boolean;
  time: number;
  reduce: boolean;
} | null = null;
export function initWalk(s: State) {
  focus =
    s.apps.length === shops.length
      ? -1
      : tour.find((i) => !s.apps.includes(i))!;
  staged = true;
  overview = focus < 0;
  previous = phoneState = "";
  automatic = [];
  arrived = undefined;
  flight = null;
  flyer.hidden = true;
  visited = !!s.apps.length;
  place(overview ? entrance : outside(focus));
}
export function viewingHall() {
  return overview;
}
export function walking() {
  return automatic.length > 0;
}
export function freeLook() {
  if (walking()) return;
  staged = false;
  overview = false;
}
export function destination(yaw: number) {
  return staged ? focus : closest(yaw);
}
export function nextShop(yaw: number, delta: number) {
  const i = destination(yaw);
  const j = tour.indexOf(i);
  return i < 0
    ? tour[delta > 0 ? 0 : tour.length - 1]
    : tour[(j + delta + tour.length) % tour.length];
}
export function go(
  i: number,
  enter: boolean,
  reduced: boolean,
  callback?: () => void
) {
  const target = i < 0 ? entrance : outside(i);
  const sh = shops[i],
    room = insideShop(),
    source = pose();
  const points: Step[] = [];
  function leg(to: Pose, duration?: number) {
    const a = points.at(-1) ?? source;
    const len = Math.hypot(to.x - a.x, to.z - a.z),
      turn = Math.abs(wrap(to.yaw - a.yaw));
    if (len < 0.015 && turn < 0.01 && Math.abs(to.pitch - a.pitch) < 0.01)
      return;
    points.push({
      ...to,
      duration:
        duration ??
        Math.max(0.32, turn * 0.32, Math.min(2.6, len * 0.16 + 0.12)),
    });
  }
  if (room >= 0) {
    const door = shops[room];
    if (Math.abs(door.z - source.z) > 0.22) leg({ ...source, z: door.z }, 0.32);
    leg({ ...source, x: door.side * 1.8, z: door.z, pitch: 0 }, 0.47);
  }
  if (enter) {
    leg({
      x: sh.side * 1.72,
      z: sh.z,
      yaw: (-sh.side * Math.PI) / 2,
      pitch: -0.04,
    });
    leg(
      {
        x: sh.side * 4.05,
        z: sh.z,
        yaw: (-sh.side * Math.PI) / 2,
        pitch: -0.06,
      },
      0.64
    );
  } else {
    const a = points.at(-1) ?? source,
      dz = target.z - a.z;
    if (Math.abs(dz) > 3.4 || (a.z > 6.5 && i >= 0) || (i < 0 && a.z < 8.5)) {
      const heading = dz > 0 ? Math.PI : 0;
      // The standing directory leaves a narrow passage on the left.
      if (a.z >= 6.5 && a.z <= 8.2 && a.x < -2.25)
        leg({ ...a, z: dz < 0 ? 6.42 : 8.34 }, 0.24);
      const start = points.at(-1) ?? source;
      const z = start.z;
      leg({ x: 0.18, z, yaw: heading, pitch: 0 }, 0.5);
      leg({ x: 0.18, z: target.z, yaw: heading, pitch: 0 });
    }
    leg(target);
  }
  focus = i;
  staged = true;
  overview = i < 0;
  visited = true;
  from = source;
  automatic = reduced ? [] : points;
  arrived = callback;
  elapsed = 0;
  if (!walking()) {
    if (points.length) place(points[points.length - 1]);
    arrived = undefined;
    callback?.();
  }
}
export function advance(dt: number) {
  if (!automatic.length) return;
  elapsed += dt;
  const to = automatic[0],
    f = smooth(Math.min(1, elapsed / to.duration));
  place({
    x: from.x + (to.x - from.x) * f,
    z: from.z + (to.z - from.z) * f,
    yaw: from.yaw + wrap(to.yaw - from.yaw) * f,
    pitch: from.pitch + (to.pitch - from.pitch) * f,
  });
  if (f === 1) {
    automatic.shift();
    from = pose();
    elapsed = 0;
    if (!automatic.length) {
      const fn = arrived;
      arrived = undefined;
      fn?.();
    }
  }
}
export function transfer(i: number, install: boolean, reduced: boolean) {
  visited = true;
  pocket.querySelector("i.pending")?.classList.remove("pending");
  flight = { id: i, install, time: 0, reduce: reduced };
  const shop = shops[i];
  flyer.textContent = shop.mark;
  flyer.style.background = shop.color;
}
function renderFlight(dt: number) {
  if (!flight) return;
  const { id, install, reduce } = flight;
  const t = (flight.time += dt);
  const slot = pocket.querySelector<HTMLElement>('[data-slot="' + id + '"] i');
  if (!slot || t >= 1.32 || reduce) {
    flyer.hidden = true;
    flight = null;
    slot?.classList.remove("pending");
    return;
  }
  slot.classList.toggle("pending", install);
  const start = signPoint(id),
    box = slot.getBoundingClientRect();
  const u = smooth(Math.max(0, Math.min(1, (t - 0.06) / 1.22)));
  const f = install ? u : 1 - u;
  const x = start.x * (1 - f) + (box.left + box.width / 2) * f;
  const y =
    start.y * (1 - f) +
    (box.top + box.height / 2) * f -
    95 * Math.sin(f * Math.PI);
  const scale =
    (76 * (1 - f) + box.width * f + 28 * Math.sin(f * Math.PI)) / 72;
  flyer.hidden = !start.visible || hud.hidden;
  flyer.style.transform =
    "translate3d(" +
    x +
    "px," +
    y +
    "px,0) translate(-50%,-50%) rotate(" +
    -11 * Math.sin(f * Math.PI) +
    "deg) scale(" +
    scale +
    ")";
}
export function drawWalk(
  s: State,
  mode: string,
  yaw: number,
  prompt: string,
  busy: Map<number, number>,
  dt: number,
  story: boolean,
  shot = false
) {
  hud.hidden = !shot && (story || !!mode);
  hud.classList.toggle("cutaway", shot);
  hud.inert = shot;
  if (story && !shot) {
    flyer.hidden = true;
    return;
  }
  const ids = language + ":" + s.apps.join(",");
  if (phoneState !== ":" + ids) {
    phoneState = ":" + ids;
    pocket.innerHTML =
      '<div class="signal">18:42 <span>▮▮▮　▰</span></div>' +
      slots(s, true) +
      button(
        "home",
        say("Phone　<kbd>Tab</kbd>", "Téléphone　<kbd>Tab</kbd>"),
        "raise"
      );
    status.textContent =
      s.apps.length + " / " + shops.length + say(" apps", " applis");
  }
  renderFlight(dt);
  if (hud.hidden || shot) {
    hud.classList.remove("moving");
    previous = "";
    return;
  }
  const id = destination(yaw),
    shop = shops[id],
    closed = s.apps.includes(id),
    room = insideShop();
  const all = s.apps.length === shops.length,
    moving = walking();
  const stamp = [
    ids,
    id,
    room,
    closed,
    busy.has(id),
    moving,
    visited,
    overview,
    prompt,
  ].join("/");
  if (stamp === previous) return;
  previous = stamp;
  const first = !visited && !s.apps.length;
  hud.classList.toggle("moving", moving);
  hud.classList.toggle("overview", overview);
  hud.classList.toggle("first", first);
  el("hint").innerHTML = first
    ? say(
        "Install an app and its shop disappears. Uninstall to bring it back.",
        "Installe une appli et la boutique disparaît. Désinstalle-la pour la retrouver."
      )
    : all
      ? say(
          "The whole mall fits in your pocket.",
          "Tout le centre commercial tient dans ta poche."
        )
      : overview
        ? say(
            "Pick a shop on your phone to walk there.",
            "Choisis une boutique sur ton téléphone pour t’y rendre."
          )
        : room >= 0
          ? say(
              "Click an object or press E. Drag to look around.",
              "Clique sur un objet ou appuie sur E. Fais glisser la souris pour regarder autour de toi."
            )
          : closed && shop && !busy.has(id)
            ? say(
                "Uninstall " +
                  appName(id) +
                  " to bring back " +
                  shopName(shop.i) +
                  ".",
                "Désinstalle " +
                  appName(id) +
                  " pour retrouver " +
                  shopName(shop.i) +
                  "."
              )
            : say(
                "WASD walk　 ·　 Drag to look　 ·　 Tab phone",
                "WASD pour marcher　 ·　 Souris pour regarder　 ·　 Tab pour le téléphone"
              );
  for (const slot of pocket.querySelectorAll<HTMLElement>("[data-slot]"))
    slot.classList.toggle("here", Number(slot.dataset.slot) === id);
  if (moving) {
    controls.innerHTML =
      '<span class="walking">' +
      (overview ? "Les Galeries du Pin" : shopName(shop.i)) +
      "</span>";
    return;
  }
  controls.style.setProperty("--accent", shop?.color ?? "#ffd28a");
  const previousButton = button("previous", "←", "previous");
  const next = button(
    "next",
    say("Next shop　→", "Boutique suivante　→"),
    "next"
  );
  const tourEnd =
    all && !overview
      ? button(
          "question",
          say("See the whole mall　→", "Voir les Galeries　→"),
          "next"
        )
      : next;
  if (room >= 0) {
    controls.innerHTML =
      button("stepout", say("← Step outside", "← Sortir")) +
      button("browse", "<kbd>E</kbd> " + (prompt || activity(room)), "main");
  } else if (!shop) {
    controls.innerHTML =
      (prompt ? button("use", "<kbd>E</kbd> " + prompt) : "") +
      button(
        all ? "question" : "home",
        all
          ? say("Bring a shop back", "Faire revenir une boutique")
          : say("Find a shop", "Trouver une boutique"),
        "main"
      ) +
      next;
  } else {
    const changing = busy.has(id);
    const primary = changing
      ? '<span class="changing">' +
        (closed
          ? say("Installing ", "Installation de ")
          : say("Reopening ", "Réouverture de ")) +
        (closed ? appName(id) : shopName(shop.i)) +
        "…</span>"
      : button(
          "toggle",
          "<kbd>E</kbd> " +
            (closed
              ? say("Uninstall ", "Désinstaller ")
              : say("Install ", "Installer ")) +
            appName(id),
          "main"
        );
    controls.innerHTML =
      previousButton +
      (closed
        ? button("app" + id, say("Open ", "Ouvrir ") + appName(id))
        : changing
          ? ""
          : button("enter", say("Go inside", "Entrer"))) +
      primary +
      tourEnd;
  }
  controls
    .querySelector(".previous")
    ?.setAttribute("aria-label", say("Previous shop", "Boutique précédente"));
}
export function listenWalk(act: (a: string) => void) {
  hud.onclick = el("top").onclick = (e) => {
    const btn = (e.target as HTMLElement).closest("button");
    if (btn?.dataset.id && !walking()) act(btn.dataset.id);
  };
}
