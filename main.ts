import { balance } from "./data";
import {
  openTool,
  resetTools,
  toolFrame,
  toolAction,
  keepsakes,
} from "./counter";
import { shops, films, tracks, restore, fresh, done, install } from "./data";
import {
  cam,
  renderer,
  draw,
  aim,
  held,
  select,
  animate,
  places,
  free,
} from "./world";
import { albums, directory } from "./art";
import { sound, start, effect, restart } from "./audio";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!,
  ui = $("aside"),
  canvas = renderer.domElement,
  tip = $("footer"),
  intro = $("#intro");
function load(k: string) {
  try {
    return localStorage.getItem(k) || "";
  } catch {
    return "";
  }
}
let s = restore(load("pin1")),
  opt = {
    mute: false,
    captions: false,
    reduced: false,
    low: false,
    sensitivity: 1,
  };
try {
  const v = JSON.parse(load("pinSettings"));
  for (const k of Object.keys(opt) as (keyof typeof opt)[])
    if (typeof v[k] === typeof opt[k]) Object.assign(opt, { [k]: v[k] });
} catch {}
opt.sensitivity = Math.max(0.25, Math.min(2, opt.sensitivity));
function save() {
  try {
    localStorage.setItem("pin1", JSON.stringify(s));
    localStorage.setItem("pinSettings", JSON.stringify(opt));
  } catch {}
}
let mode = "",
  yaw = 0,
  pitch = 0,
  item = 0,
  rotation = 0,
  angle = 0,
  track = 0,
  app = 4,
  last = performance.now(),
  clock = 0,
  hint = 9,
  captionTime = 0,
  drag = false,
  look = false,
  started = false,
  wait = 0;
const pos = cam.position,
  keys = new Set<string>(),
  closing = new Map<number, number>();
function caption(t: string) {
  if (opt.captions) {
    $("#cc").textContent = t;
    captionTime = 3;
  }
}
let unfold = false;
function reset() {
  resetTools();
  unfold = true;
  closing.clear();
  places.forEach((p, i) => (p.progress = s.apps.includes(i) ? 1 : 0));
  pos.set(0, 1.58, 10.48);
  yaw = 0;
  pitch = -0.045;
  hint = 10;
  show(s.adult ? "message" : s.rental >= 0 ? "" : "note");
}
function size() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(opt.low ? 0.72 : Math.min(devicePixelRatio, 1.4));
  renderer.setSize(innerWidth, innerHeight);
}
onresize = size;
size();
const btn = (id: string, t: string, disabled = false) =>
  '<button data-id="' +
  id +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  t +
  "</button>";
const receipt = () =>
  "<pre>    ▶ VIDÉO DU PIN\n    Montréal, QC\n18 DÉC 1998       18:42\n------------------------\n" +
  films[s.rental]?.title +
  "\n\nLOCATION TTC     $ 3.49\nCOMPTANT        $" +
  (s.paidFrom / 100).toFixed(2) +
  "\nRENDU           $" +
  ((s.paidFrom - 349) / 100).toFixed(2) +
  "\n\nRETOUR      20 DÉC 1998\n ||| || ||||| | ||| ||\n       MERCI !</pre>";
const clear = () => Math.abs(pos.x) < 2.13 && pos.z < 10.9 && pos.z > -10;
const home = () =>
  "<section>" +
  shops
    .map(({ i, mark, color, app }) =>
      s.apps.includes(i)
        ? '<button style="background:' +
          color +
          '" data-id="app' +
          i +
          '">' +
          mark +
          "<small>" +
          app +
          "</small></button>"
        : "<span></span>"
    )
    .join("") +
  "</section>";
const player = () =>
  s.song >= 0 ? btn("play", (s.playing ? "Ⅱ  " : "▶  ") + tracks[s.song]) : "";
function show(m: string) {
  if (m === "app" && app < 4) m = "tool";
  if (m === "tool") hint = 0;
  if (m !== "note") unfold = false;
  if (mode === "station" && m !== "station") {
    restart();
    save();
  }
  mode = m;
  drag = look = false;
  keys.clear();
  if (m && m !== "note" && document.pointerLockElement)
    document.exitPointerLock();
  ui.className = "";
  let h = "",
    back = btn("back", "Back"),
    close = btn("close", "Close");
  if (m === "note") {
    ui.className = "paper";
    h =
      "I’ve got the pizza. You pick the movie. Please, no more submarines.<br>— Jo<br>" +
      btn("close", "Fold   ·   E") +
      "   " +
      ("$" + (balance(s) / 100).toFixed(2)) +
      keepsakes(s) +
      (s.pocket ? btn("atlas", "Pocket map") : "") +
      (s.rental >= 0 ? btn("receipt", "Receipt") : "");
  }
  if (m === "map")
    h =
      '<img style="width:min(100%,53vh)" src="' +
      directory.image.toDataURL() +
      '"><br>' +
      close;
  if (m === "inspect" || m === "read") {
    const f = films[item];
    ui.className = m;
    const avail =
      item === 1
        ? "Out on loan"
        : s.adult
          ? "Available · Free"
          : s.rental >= 0
            ? "Rental paid"
            : "Available · $3.49";
    h =
      (m === "read"
        ? "<strong>" +
          f.title +
          "</strong><p>" +
          f.meta +
          "</p>" +
          f.copy +
          "<p><i>" +
          f.note +
          "</i></p>"
        : "<b>" + avail + "</b><br>") +
      btn("flip", m === "read" ? "Case" : "Flip · F") +
      (m === "read" ? "" : btn("read", "Large type · R")) +
      btn(
        "take",
        item === 1
          ? "Out on loan"
          : s.carry === item
            ? "Put back"
            : s.carry >= 0
              ? "Swap tape"
              : "Carry · E",
        item === 1 || (!s.adult && s.rental >= 0)
      ) +
      close;
  }
  if (m === "pay")
    h =
      "<h2>Vidéo du Pin</h2>" +
      (s.carry < 0
        ? "Choose a tape from the back wall first."
        : "<p>" +
          films[s.carry].title +
          "</p>" +
          btn("scan", s.adult ? "Borrow · Free" : "Scan tape · $3.49")) +
      close;
  if (m === "receipt")
    h = receipt() + "<small>Jo is waiting at the bus stop.</small>" + close;
  if (m === "borrow")
    h =
      "<p>" +
      films[s.tape].title +
      "</p><p>“You can keep it till Sunday.” — M.</p>" +
      close;
  if (m === "station") {
    caption("Headphones · " + tracks[track]);
    h =
      "<h2>Face B   /   Casque 02</h2>" +
      albums.map((a) => '<img src="' + a.image.toDataURL() + '">').join("") +
      "<p>" +
      tracks
        .map((n, i) => btn("track" + i, (track === i ? "♫  " : "") + n))
        .join("") +
      "</p>" +
      (s.adult
        ? "<small>“I kept side B for you.” — Lise</small>" +
          btn("mix", "Take mixtape · Free")
        : "<small>Lise’s pick   /   Rue des Pins</small>") +
      btn("close", "Hang up");
  }
  if (["message", "home", "offers", "offer", "app", "reveal"].includes(m)) {
    ui.className = "phone" + (m === "reveal" ? " align" : "");
    const shop = shops[app];
    h = "<header><strong>18:42</strong> Fri 18 Dec 2026　 ▰</header>";
    if (m === "message")
      h +=
        "<h3>Jo</h3>I’ve got the pizza. You pick the movie. Put something on while I’m on the way?" +
        receipt() +
        (s.rental === 2
          ? "Still can’t believe they filed that under Legal Thrillers.<br>"
          : "") +
        btn("home", "Home") +
        close;
    if (m === "home")
      h +=
        home() +
        (s.apps.includes(4)
          ? player()
          : s.mix >= 0
            ? "<small>♫  " + tracks[s.mix] + "</small>"
            : "") +
        (s.movie >= 0 ? "<small>▶ " + films[s.movie].title + "</small>" : "") +
        "<p>" +
        (s.apps.length < 6 ? btn("offers", "Get apps") : "") +
        keepsakes(s) +
        (s.pocket && !s.apps.includes(0) ? btn("atlas", "Pocket map") : "") +
        btn("message", "Jo") +
        close +
        "</p>";
    if (m === "offers")
      h +=
        "<h2>Get apps</h2>" +
        shops

          .filter((a) => !s.apps.includes(a.i))
          .map((a) => btn("offer" + a.i, a.mark + "  " + a.app))
          .join("") +
        "<p>" +
        btn("home", "Home") +
        "</p>";
    if (m === "offer")
      h +=
        "<h2>" +
        shop.mark +
        " " +
        shop.app +
        "</h2><p>" +
        (app < 4
          ? [
              "Live directions, right down to the side passage.",
              "Verglas · Free play, wherever you are.",
              "Shoot here or revisit the old angle.",
              "Precision stopwatch and blind ten-second challenge.",
            ][app]
          : app === 4
            ? "Identify & play<br>“" +
              tracks[s.favourite] +
              "” in full fidelity."
            : "Watch any film instantly.<br>Even Below the Sound.") +
        "</p>" +
        (clear()
          ? btn("install", "Install")
          : "<p>Step into the centre of the hall to install.</p>") +
        back;
    if (m === "app")
      h +=
        "<h3>" +
        shop.mark +
        " " +
        shop.app +
        "</h3>" +
        (app === 4 ? tracks : films.map((f) => f.title))
          .map((n, i) =>
            btn(
              "pick" + i,
              ((app === 4 ? s.song : s.movie) === i ? "✓ " : "") + n
            )
          )
          .join("") +
        "<p>" +
        (app === 4 ? player() : "") +
        btn("home", "Home") +
        close +
        "</p>";
    if (m === "reveal")
      h +=
        home().replaceAll("<button", "<button disabled") +
        "<p>Jo　 I’m outside." +
        (s.movie === 1 ? " Oh, come on." : "") +
        "</p>" +
        btn("lower", "Lower · Tab") +
        btn("end", "Step outside");
  }
  if (m === "leave")
    h =
      "<p>" +
      (done(s)
        ? "Meet Jo outside?"
        : s.adult
          ? "Pick a movie and a song for Jo."
          : "Rent a movie for Jo first.") +
      "</p>" +
      (done(s) ? btn("leave", "Go to the bus stop") : "") +
      close;
  if (m === "snow") {
    ui.style.background = "transparent";
    h = receipt() + btn("next", "Catch the bus");
  } else ui.style.background = "";
  if (m === "pause")
    h =
      "<h2>Les Galeries du Pin</h2><p>WASD walk · Mouse or arrows look<br>E interact · Tab " +
      (s.adult ? "phone" : "note") +
      " · C carried tape</p>" +
      (["mute", "captions", "reduced", "low"] as const)
        .map((k, j) =>
          btn(
            k,
            ["Mute", "Captions", "Reduced motion", "Low quality"][j] +
              (opt[k] ? " ✓" : " –")
          )
        )
        .join("") +
      '<label>Sensitivity <input type=range min=.25 max=2 step=.05 value="' +
      opt.sensitivity +
      '"></label>' +
      btn("close", "Resume") +
      btn("new", "New game…");
  if (m === "new")
    h =
      "Start over in 1998?<p>" +
      btn("reset", "Erase & restart") +
      back +
      "</p>";
  if (m === "end") {
    ui.className = "end";
    h =
      "<h1>Everything Must Go</h1><p>Les Galeries du Pin  ·  Montréal</p>" +
      btn("reset", "Replay 1998") +
      btn("again", "Replay 2026");
  }
  ui.innerHTML = h;
  if (m === "tool") {
    openTool(s, app, s.apps.includes(app));
    save();
  }
}
function inspect(i: number) {
  item = i;
  select(i);
  rotation = angle = -0.12;
  show("inspect");
}
function act(a: string) {
  const j = Number(a.slice(-1));
  if (mode === "tool" && !["back", "close", "home"].includes(a))
    return toolAction(a, s, save);
  const shop = shops.find((sh) => sh.action === a);
  if (shop && shop.i < 4) {
    app = shop.i;
    effect(app === 0 ? "fold" : "push");
    return show("tool");
  }
  if (a === "old" || a === "recent") {
    app = 2;
    show("tool");
    openTool(s, 2, false, a);
    return;
  }
  if (a === "back" && ["inspect", "read"].includes(mode)) effect("close");
  if (a === "back")
    return show(mode === "offer" ? "offers" : mode === "new" ? "pause" : "");
  if (a === "close") {
    if (mode === "inspect" || mode === "read") effect("close");
    return show("");
  }
  if (a === "flip") {
    if (mode === "read") return show("inspect");
    angle += Math.PI;
    return;
  }
  if (a === "take" && item !== 1 && (s.adult || s.rental < 0)) {
    s.carry = s.carry === item ? -1 : item;
    hint = 0;
    effect("close");
    save();
    return show("");
  }
  if (
    a === "scan" &&
    mode === "pay" &&
    s.carry >= 0 &&
    (s.adult || s.rental < 0)
  ) {
    if (s.adult) s.movie = s.tape = s.carry;
    else {
      s.paidFrom = balance(s);
      s.rental = s.carry;
    }
    s.carry = -1;
    effect("pay");
    caption("Scanner chirps · printer ratchets");
    save();
    return show(s.adult ? "borrow" : "receipt");
  }
  if (a.startsWith("track")) {
    track = j;
    restart();
    return show("station");
  }
  if (a === "mix") {
    s.mix = s.song = track;
    s.playing = false;
    effect("wind");
    save();
    return show("");
  }
  if (a.startsWith("offer") && a !== "offers") {
    app = j;
    return show("offer");
  }
  if (a.startsWith("app") && a !== "app") {
    app = j;
    return show("app");
  }
  if (a === "install") {
    if (mode === "offer" && install(s, app, clear())) {
      closing.set(app, clock);
      if (app === 4) restart();
      save();
      return show("app");
    }
    return;
  }
  if (a.startsWith("pick")) {
    if (app === 4) {
      s.song = j;
      s.playing = true;
      restart();
    } else s.movie = j;
    save();
    return show("app");
  }
  if (a === "play") {
    s.playing = !s.playing;
    restart();
    save();
    return show(mode);
  }
  if (a === "leave") {
    effect("door");
    caption("Doors slide apart · wind from outside");
    if (!s.adult) {
      pos.set(0, 1.56, 12.4);
      yaw = Math.PI;
      pitch = 0;
      return show("snow");
    }
    pos.set(0, 1.58, 10.48);
    yaw = 0;
    pitch = -0.045;
    return show("reveal");
  }
  if (a === "next") {
    show("transition");
    $("#bus").className = opt.reduced ? "" : "go";
    setTimeout(() => {
      s.adult = true;
      save();
      reset();
      effect("door");
      effect("buzz");
      $("#bus").className = "";
    }, 1000);
    return;
  }
  if (a === "again" || a === "reset") {
    const { rental, favourite, paidFrom, best, strip, wound, pocket } = s;
    s = fresh();
    if (a === "again")
      Object.assign(s, {
        rental,
        favourite,
        paidFrom,
        best,
        strip,
        wound,
        pocket,
        adult: true,
      });
    save();
    reset();
    return;
  }
  if (["mute", "captions", "low", "reduced"].includes(a)) {
    const k = a as "mute";
    opt[k] = !opt[k];
    save();
    size();
    return show("pause");
  }
  if (a === "end") {
    s.playing = false;
    save();
    effect("door");
    show("transition");
    setTimeout(() => show("end"), 820);
    return;
  }
  show(a);
}
ui.onclick = (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (b) act(b.dataset.id!);
};
ui.oninput = (e) => {
  if ((e.target as HTMLInputElement).type !== "range") return;
  opt.sensitivity = +(e.target as HTMLInputElement).value;
  save();
};
function use() {
  const a = aim();
  if (!a) return;
  if (/^\d$/.test(a)) inspect(+a);
  else if (a === "exit") show("leave");
  else if (a === "pay") show(!s.adult && s.rental >= 0 ? "receipt" : "pay");
  else act(a);
}
function gesture() {
  start();
  started = true;
}
onkeydown = (e) => {
  gesture();
  const k = e.key.toLowerCase();
  if (
    (k === "tab" &&
      !["snow", "end", "pause", "pay", "station", "leave", "new"].includes(
        mode
      )) ||
    k.startsWith("arrow")
  )
    e.preventDefault();
  if (e.repeat) return;
  if (k === "tab" && mode !== "end") {
    if (["lower", "reveal"].includes(mode))
      return show(mode === "lower" ? "reveal" : "lower");
    if (!mode || mode === "note" || ui.classList.contains("phone"))
      show(mode ? "" : s.adult ? "home" : "note");
    return;
  }
  if (mode === "lower" && k === "e") return show("reveal");
  if (["snow", "end", "transition", "lower"].includes(mode)) return;
  if (k === "escape") {
    if (mode === "reveal") return show("lower");
    return mode ? act("back") : show("pause");
  }
  if (mode === "tool" && (k === " " || k === "e")) {
    e.preventDefault();
    ui.querySelector<HTMLButtonElement>(
      "[data-id=brake],[data-id=push]"
    )?.click();
    return;
  }
  if (mode === "note" && ["e", "w", "a", "s", "d"].includes(k)) {
    show("");
    if (k === "e") return;
  }
  if (mode === "inspect" || mode === "read") {
    if (k === "f") act("flip");
    if (k === "r") show(mode === "read" ? "inspect" : "read");
    if (k === "e") return act("take");
    if (k === "arrowleft" || k === "arrowright")
      angle += k === "arrowleft" ? -0.24 : 0.24;
  }
  if (mode) return;
  keys.add(k);
  if (k === "e") use();
  if (k === "c" && s.carry >= 0) inspect(s.carry);
};
onkeyup = (e) => keys.delete(e.key.toLowerCase());
onblur = () => {
  keys.clear();
  look = drag = false;
};
onpointerdown = (e) => {
  gesture();
  if (e.target !== canvas) return;
  if (mode === "inspect") {
    drag = true;
    return;
  }
  if (mode === "note") return show("");
  if (mode) return;
  if (document.pointerLockElement) use();
  else {
    look = true;
    wait = 0;
  }
};
onpointerup = () => {
  if (look && !mode && wait < 5) {
    if (aim()) use();
    else canvas.requestPointerLock()?.catch(() => {});
  }
  look = drag = false;
};
onmousemove = (e) => {
  if (drag) {
    angle += e.movementX * 0.015;
    return;
  }
  if (!mode && (document.pointerLockElement || look)) {
    wait += Math.abs(e.movementX) + Math.abs(e.movementY);
    yaw -= e.movementX * 0.002 * opt.sensitivity;
    pitch -= e.movementY * 0.002 * opt.sensitivity;
  }
};
let stride = 0;
function frame(now: number) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  if (mode !== "pause" && mode !== "new") {
    clock += dt;
    if (started) hint -= dt;
    if (unfold && mode === "note" && hint < 4) show("");
    for (const [i, when] of closing) {
      const elapsed = clock - when;
      if (elapsed > 0.9) {
        if (!places[i].progress) {
          effect("gate", i);
          caption(
            "Steel shutter rattles · " +
              ((shops[i].side * 4 - pos.x) * Math.cos(yaw) -
                (shops[i].z - pos.z) * Math.sin(yaw) >
              0
                ? "right"
                : "left")
          );
        }
        places[i].progress = Math.min(
          1,
          0.001 + Math.max(0, elapsed - 1.34) / 1.84
        );
        if (places[i].progress === 1) closing.delete(i);
      }
    }
  }
  const key = (k: string) => Number(keys.has(k));
  if (!mode) {
    yaw += (key("arrowleft") - key("arrowright")) * dt * 1.6;
    pitch += (key("arrowup") - key("arrowdown")) * dt * 1.3;
    const f = key("w") - key("s"),
      r = key("d") - key("a"),
      v = (dt * 2.68) / Math.max(1, Math.hypot(f, r));
    const x = pos.x + v * (r * Math.cos(yaw) - f * Math.sin(yaw)),
      z = pos.z - v * (f * Math.cos(yaw) + r * Math.sin(yaw));
    const allowed = (x: number, z: number) => free(x, z, closing);
    const { x: oldX, z: oldZ } = pos;
    if (allowed(x, pos.z)) pos.x = x;
    if (allowed(pos.x, z)) pos.z = z;
    stride += Math.hypot(oldX - pos.x, oldZ - pos.z);
    if (stride > 1.15) {
      effect("step");
      stride = 0;
    }
  }
  pitch = Math.max(-1.34, Math.min(1.34, pitch));
  cam.rotation.set(pitch, yaw, 0, "YXZ");
  cam.updateMatrixWorld();
  held.visible = mode === "inspect";
  rotation += (angle - rotation) * (opt.reduced ? 1 : 1 - Math.exp(-16 * dt));
  held.position.set(0, 0.013, -0.32);
  held.rotation.set(-0.025, rotation, 0);
  if (mode === "station" && !s.adult) {
    s.plays[track] += dt;
    s.favourite = s.plays.indexOf(Math.max(...s.plays));
  }
  sound(
    pos.x,
    pos.z,
    yaw,
    mode === "station" ? track : s.playing ? s.song : -1,
    s.adult ? s.favourite : 0,
    places.map((p) => p.progress > 0),
    opt.mute || mode === "pause" || mode === "end",
    closing.has(1)
  );
  animate(clock, s.adult, s.wound);
  toolFrame(s, mode === "tool", !mode, save);
  draw();
  const a = mode ? "" : aim();
  const prompt = a
    ? films[+a]?.title ||
      (
        {
          atlas: "Unfold pocket map",
          arcade: "Verglas · Brake on ice",
          booth: "Three exposures",
          watch: "Pick up chronograph",
          map: "Directory",
          pay: "Checkout",
          exit: "Bus stop",
        } as Record<string, string>
      )[a] ||
      "Listen · " + tracks[+a.slice(-1)]
    : "";
  tip.textContent =
    mode === "lower"
      ? "Tab   Raise phone"
      : prompt
        ? "E   " + prompt
        : !mode && s.carry >= 0 && pos.x > 3 && pos.z > 1
          ? "C   " +
            films[s.carry].title +
            "   ·   Scan at CAISSE or swap on the shelf"
          : "";
  $("#dot").style.display = mode ? "none" : "block";
  intro.textContent =
    (!mode || mode === "note") && hint > 0
      ? (s.adult ? "2026" : "18 Dec 1998") +
        "   ·   18:42     /     WASD walk   ·   Drag or arrows look   ·   E interact   ·   Tab " +
        (s.adult ? "phone" : "note") +
        "   ·   Esc pause"
      : "";
  if ((captionTime -= dt) < 0) $("#cc").textContent = "";
  requestAnimationFrame(frame);
}
reset();
requestAnimationFrame(frame);
