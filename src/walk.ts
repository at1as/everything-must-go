import { activity, appName, filmTitle, language, mallName, say, shopName } from "./language";
import { directoryOrder, shops, tour, type State } from "./data";
import { greeting, portraits } from "./portraits";
import { drawWave, folding } from "./wave";
import { names } from "./people";
import { cam, signPoint } from "./world";

const el = (id: string) => document.getElementById(id)!;
const hud = el("walk"),
  controls = el("controls"),
  pocket = el("pocket"),
  status = el("status"),
  flyer = el("flyer");
const button = (id: string, label: string, cl = "") =>
  '<button data-id="' + id + '" class="' + cl + '">' + label + "</button>";
const openAll = () => say("Open all shops", "Tout rouvrir");
export const openLabel = () => openAll() +
  "<small>" + say("Uninstall all apps", "Désinstaller les applis") + "</small>";
export const undoLabel = () => say("Undo closures", "Annuler les fermetures");
const cardLabel = () => say("Save postcard", "Enregistrer la carte");

function roomHint(room: number, s: State) {
  switch (room) {
    case 5:
      if (s.carry >= 0) return filmTitle(s.carry) +
        say(" in hand. Check out or choose another tape.", " en main. Passe à la caisse ou choisis une autre cassette.");
      return say(
        "Choose a tape, or ask Rémi or Mina for a pick.",
        "Choisis une cassette ou demande conseil à Rémi ou à Mina."
      );
    case 4:
      return say("Pick a record to hear it. Take a mixtape home.",
        "Choisis un disque pour l’écouter. Emporte une compilation.");
    case 12:
      return say("Try Sacha’s tape on each stereo.", "Essaie la cassette de Sacha sur chaque chaîne.");
    case 13:
      return say("Pick from the crates. What’s for supper?", "Pige dans les caisses. Qu’est-ce qu’on mange ce soir ?");
    case 14:
      return say("Pick a seat. You can finish the film on your phone.",
        "Choisis ta place. Tu peux finir le film sur ton téléphone.");
    case 15:
      return say("Choose a coat for Inès to try on.", "Choisis un manteau à faire essayer à Inès.");
    default:
      return say("Choose an object. Drag to look around.",
        "Choisis un objet. Fais glisser pour regarder autour de toi.");
  }
}

const doorwayAction = (i: number) => insideShop() === i
  ? say("Step outside", "Sortir") : say("Go inside", "Entrer");
function visitLabel(i: number, here: boolean) {
  if (here) return doorwayAction(i) + " · " + shopName(i);
  const to = [
    "chez ", "à l’", "chez ", "à l’", "chez ", "chez ",
    "à la ", "au ", "à la ", "", "chez ", "à la ",
    "chez ", "au ", "au ", "chez ",
  ][i];
  return say("Walk to ", "Aller " + to) + shopName(i);
}

export function slots(
  s: State,
  compact = false,
  removing = false,
  story = false,
  current = -1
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
            : visitLabel(i, current === i);
        return (
          "<button " +
          (current === i ? 'aria-current="location" ' : "") +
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
          '">' +
          (removing && installed
            ? '<img alt="" src="' + portraits[i] + '">'
            : "<i>" + mark + "</i>") +
          (compact
            ? ""
            : "<span>" +
              (installed ? (removing ? "− " : "") + app : name) +
              "<em>" + (installed ? name : current === i ? doorwayAction(i) : app) + "</em></span>") +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}

type Pose = { x: number; z: number; yaw: number; pitch: number };
type Step = Pose & { duration: number; quiet?: boolean };
const pos = cam.position;
const wrap = (r: number) => Math.atan2(Math.sin(r), Math.cos(r));
const smooth = (x: number) => x * x * (3 - 2 * x);
const horizontalPhone = matchMedia("(max-aspect-ratio: 4/3), (max-width: 760px)");
export const outside = (i: number): Pose => {
  const { side, z } = shops[i];
  // Leave space below the storefront when the phone sits across the floor.
  const across = horizontalPhone.matches;
  return {
    x: -side * (across ? 2.14 : Math.max(1.11, 5 / cam.aspect - 2.46)),
    z: z + 0.28,
    yaw: -side * 1.504 - (across ? 0 : 0.035),
    pitch: cam.aspect < 0.63 ? -0.165 : across ? -0.065 : 0.062,
  };
};
const entrance = (): Pose => ({
  x: 0, z: 10.48, yaw: 0, pitch: cam.aspect < 0.63 ? -0.21 : -0.045,
});
function counter(i: number): Pose {
  const { side, z } = shops[i];
  return {
    x: side * (cam.aspect < 1.28 ? 3.14 : 3.36),
    z,
    yaw: (-side * Math.PI) / 2,
    pitch: cam.aspect < 1 ? -0.16 : -0.072,
  };
}
// Reframe guided stops on resize, leaving free look and the story alone.
let entering = false;
export function reframe() {
  if (!staged) return;
  const target = overview ? entrance() : entering ? counter(focus) : outside(focus);
  if (automatic.length) Object.assign(automatic[automatic.length - 1], target);
  else place(target);
}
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
  resumed = false,
  visited = false;
let flight: {
  id: number;
  install: boolean;
  time: number;
  reduce: boolean;
} | null = null;
export function initWalk(s: State) {
  entering = false;
  focus =
    s.returned >= 0 ? s.returned : !s.apps.length || s.apps.length === shops.length
      ? -1
      : tour.find((i) => !s.apps.includes(i))!;
  staged = true;
  overview = focus < 0;
  previous = phoneState = "";
  automatic = [];
  arrived = undefined;
  flight = null;
  wake.hidden = flyer.hidden = true;
  visited = !!s.apps.length;
  resumed = visited;
  place(overview ? entrance() : outside(focus));
}
// On a long guided walk let the player pass the groups in the aisle.
// Only the pair at the chosen stop should head for their counters.
export function guidedRow() {
  return staged ? shops[focus]?.z ?? Infinity : undefined;
}
export function navigating() {
  return !overview && (!staged || walking());
}
export function walking() {
  return automatic.length > 0;
}
export function freeLook() {
  if (walking()) return;
  resumed = false;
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
  callback?: () => void,
  hold = 0
) {
  const target = i < 0 ? entrance() : outside(i);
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
    leg(counter(i), 0.64);
  } else {
    const a = points.at(-1) ?? source,
      dz = target.z - a.z;
    if (Math.abs(dz) > 3.4 || (a.z > 6.5 && i >= 0) || (i < 0 && a.z < 8.5)) {
      // Pull back into the establishing view. Keep the lit shops and
      // the groups stepping out into the aisle in front of the lens.
      const heading = i >= 0 && dz > 0 ? Math.PI : 0;
      // The standing directory leaves a narrow passage on the left.
      if (a.z >= 6.5 && a.z <= 8.2 && a.x < -2.25)
        leg({ ...a, z: dz < 0 ? 6.42 : 8.34 }, 0.24);
      const start = points.at(-1) ?? source;
      const z = start.z;
      leg({ x: 0.18, z, yaw: heading, pitch: 0 }, 0.5);
      if (i < 0) leg(target, Math.min(3.2, 1.44 + 0.05 * Math.abs(dz)));
      else leg({ x: 0.18, z: target.z, yaw: heading, pitch: 0 });
    }
    leg(target);
  }
  entering = enter;
  focus = i;
  staged = true;
  overview = i < 0;
  visited = true;
  resumed = false;
  from = source;
  if (reduced && hold) place(target);
  automatic = reduced ? [] : points;
  if (hold) {
    automatic.push({ ...target, duration: hold, quiet: true });
    from = pose();
  }
  arrived = callback;
  elapsed = 0;
  if (!walking()) {
    place(enter ? counter(i) : target);
    arrived = undefined;
    callback?.();
  }
}
export function settling() {
  return !!automatic[0]?.quiet;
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
  const time =
    flight?.id === i && flight.install !== install
      ? Math.max(0, 1.34 - flight.time)
      : 0;
  flight = { id: i, install, time, reduce: reduced };
  const shop = shops[i];
  flyer.textContent = shop.mark;
  flyer.style.background = shop.color;
}
// The small incandescent bulbs follow the symbol, in either direction.
// Re-evaluate the arc from the live endpoints even on a resize or language flip.
const wake = document.createElement("div");
wake.id = "wake";
wake.hidden = true;
flyer.before(wake);
const sparks = Array.from({ length: 14 }, () => wake.appendChild(document.createElement("i")));
function renderFlight(dt: number) {
  if (!flight) return;
  const { id, install, reduce } = flight;
  const t = (flight.time += dt);
  const slot = pocket.querySelector<HTMLElement>('[data-slot="' + id + '"] i');
  if (!slot || t >= 1.32 || reduce) {
    wake.hidden = flyer.hidden = true;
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
  wake.hidden = flyer.hidden = !start.visible || hud.hidden;
  const dx = box.left + box.width / 2 - start.x;
  const dy = box.top + box.height / 2 - start.y;
  wake.style.color = shops[id].color;
  sparks.forEach((dot, k) => {
    const life = 1 - k / sparks.length;
    const lag = Math.min(0.46, Math.abs(1 - f) * 1.4, Math.abs(f) * 1.4);
    const a = f + (install ? -1 : 1) * (1 - life + 0.09) * lag;
    const px = start.x + dx * a;
    const py = start.y + dy * a - 95 * Math.sin(Math.PI * a)
      + (11 + 21 * (1 - life)) * Math.sin(k * 2.3 + f * 7);
    dot.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) scale(' + life + ')';
  });
  wake.style.opacity = String(Math.min(1, Math.sin(f * Math.PI) * 3));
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
  shot = false,
  reduced = false
) {
  hud.hidden = !shot && (story || !!mode);
  hud.classList.toggle("cutaway", shot);
  hud.classList.toggle("quiet", !story && settling());
  hud.classList.toggle("folding", folding());
  hud.inert = shot || folding();
  if (story && !shot) {
    wake.hidden = flyer.hidden = true;
    return;
  }
  const ids = language + ":" + s.apps.join(",");
  if (phoneState !== ":" + ids) {
    phoneState = ":" + ids;
    pocket.innerHTML =
      '<div class="signal">' +
      say("18:42", "18 h 42") +
      " <span>▮▮▮　▰</span></div>" +
      slots(s, true) +
      button(
        "home",
        say("Phone　<kbd>Tab</kbd>", "Téléphone　<kbd>Tab</kbd>"),
        "raise"
      );
    status.classList.remove("address");
    status.textContent = say("18:42", "18 h 42");
  }
  renderFlight(mode === "pause" || mode === "new" || mode === "info" ? 0 : dt);
  if (folding() && !hud.hidden) drawWave(pocket, reduced);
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
    resumed,
    s.carry,
    visited,
    staged,
    overview,
    prompt,
    s.returned,
    !!s.beforeWave,
    folding(),
  ].join("/");
  if (stamp === previous) return;
  previous = stamp;
  const first = !visited && !s.apps.length && staged;
  hud.querySelector(".mast span")!.textContent = resumed
    ? say("WALK RESUMED", "VISITE REPRISE") + "　·　" + s.apps.length +
      say(" / 16 CLOSED", " / 16 FERMÉES")
    : mallName().toUpperCase() + "　 /　 MONTRÉAL";
  hud.classList.toggle("moving", moving);
  hud.classList.toggle("indoors", room >= 0 && !moving);
  hud.classList.toggle("changing", busy.has(id));
  hud.classList.toggle("overview", overview);
  hud.classList.toggle("empty", all);
  hud.classList.toggle("first", first);
  const only = s.returned >= 0 && id === s.returned && staged && room < 0;
  hud.classList.toggle("returned", only);
  const waveLabel = say("Close all shops", "Tout fermer") +
    "<small>" + say("Install all apps", "Installer les applis") + "</small>";
  el("hint").innerHTML = busy.has(id)
    ? ""
    : only
      ? '<span class="greeting">' + say("“", "«\u00a0") + greeting(id) + say("”", "\u00a0»") +
          ' <strong>— ' + names(id) + '</strong></span>' +
          button("postcard", "↓　" + cardLabel()) + button("openAll", openAll())
    : first && room < 0
      ? say(
          "Every app you install <strong>closes a shop.</strong>",
          "Chaque appli installée <strong>ferme une boutique.</strong>"
        )
      : all
        ? say(
            "The whole mall fits in your pocket.",
            "Tout le centre commercial tient dans ta poche."
          )
        : overview && s.returned >= 0
          ? say("One light on. ", "Une seule vitrine allumée. ") + shopName(s.returned) + "."
        : overview
          ? say("Pick a shop on the directory or a face for a note.",
              "Choisis une boutique au répertoire ou un visage pour lire un mot.")
          : room >= 0
            ? roomHint(room, s)
            : closed && shop && !busy.has(id)
              ? button("print" + id, say("Note from ", "Mot de ") + names(id)) +
                say(" Uninstall to reopen.", " Désinstalle l’appli pour rouvrir.")
              : shop && staged
                ? say("Choose the sign to install, the window to enter or a face for a note.",
                    "Touche l’enseigne pour installer, la vitrine pour entrer ou un visage pour lire un mot.")
                : matchMedia("(pointer: coarse)").matches
                  ? say("Drag to look. Tap a shop to walk there.",
                      "Fais glisser pour regarder. Touche une boutique pour t’y rendre.")
                : say(
                    "WASD walk　 ·　 Shift to run　 ·　 Drag to look　 ·　 Tab phone",
                    "WASD marcher　 ·　 Maj courir　 ·　 Souris regarder　 ·　 Tab téléphone"
                  );
  for (const slot of pocket.querySelectorAll<HTMLElement>("[data-slot]")) {
    const i = Number(slot.dataset.slot);
    const here = i === id;
    if (slot.classList.contains("vacant")) {
      slot.title = visitLabel(i, here);
      slot.setAttribute("aria-label", slot.title);
    }
    slot.classList.toggle("here", here);
    if (here) slot.setAttribute("aria-current", "location");
    else slot.removeAttribute("aria-current");
  }
  if (moving) {
    controls.innerHTML =
      '<span class="walking">' +
      (overview ? mallName()
        : all && closed
          ? '<img alt="" src="' + portraits[id] + '"><span>' + shopName(id) +
            '<strong>' + names(id) + '</strong></span>'
          : shopName(shop.i)) +
      "</span>";
    return;
  }
  controls.style.setProperty("--accent", shop?.color ?? "#ffd28a");
  const previousShop = say("Previous shop", "Boutique précédente");
  const previousButton = `<button data-id="previous" class="previous" aria-label="${previousShop}" title="${previousShop}">←<span> ${previousShop}</span></button>`;
  const next = button(
    "next",
    say("Next shop →", "Boutique suivante →"),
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
  } else if (overview) {
    const explore = s.returned >= 0
      ? button("visit" + s.returned, "→ " + names(s.returned))
      : all
        ? button("question", say("Bring one back", "En choisir une"))
        : button("next", say("Explore →", "Explorer →") +
            (s.apps.length ? "" : "<small>" + say("One shop at a time", "Une à la fois") + "</small>"), "next");
    controls.innerHTML =
      (all ? "" : button("wave", waveLabel, "main")) +
      (s.apps.length ? button("openAll", openLabel(), "reopen") : "") +
      explore;
    if (s.beforeWave?.apps.length)
      el("hint").innerHTML += " " + button("undoWave", "↶ " + undoLabel());
  } else if (!shop) {
    controls.innerHTML =
      (prompt ? button("use", "<kbd>E</kbd> " + prompt) : "") +
      (all
        ? button("question", say("Bring a shop back", "Faire revenir une boutique"), "main")
        : button("home", say("Find a shop", "Trouver une boutique"), "main")) +
      next;
  } else {
    const changing = busy.has(id);
    const primary = changing
      ? '<span class="changing">' +
        (closed
          ? say("Installing ", /^[AEIOU]/.test(appName(id)) ? "Installation d’" : "Installation de ")
          : say("Reopening ", "Réouverture · ")) +
        (closed ? appName(id) : shopName(shop.i)) +
        "…</span>"
      : button(
          "toggle",
          "<kbd>E</kbd> " +
            (closed
              ? say("Uninstall ", "Désinstaller ")
              : say("Install ", "Installer ")) +
            appName(id),
          closed ? "main reopen" : only ? "" : "main"
        );
    controls.innerHTML =
      previousButton +
      (changing
        ? ""
        : closed
          ? button("app" + id, say("Open ", "Ouvrir ") + appName(id))
          : button("enter", say("Go inside", "Entrer"), only ? "main" : "")) +
      primary +
      tourEnd;
  }
}
export function listenWalk(act: (a: string) => void) {

  pocket.onpointerover = (e) => {
    const slot = (e.target as HTMLElement).closest("button[data-slot]");
    if (slot) {
      status.textContent = slot.getAttribute("aria-label");
      status.classList.add("address");
    }
  };
  pocket.onpointerout = () => {
    status.textContent = say("18:42", "18 h 42");
    status.classList.remove("address");
  };
  hud.onclick = el("top").onclick = (e) => {
    const btn = (e.target as HTMLElement).closest("button");
    const action = btn?.dataset.id;
    if (action && (!walking() || action === "pause" || action === "info")) act(action);
  };
}
