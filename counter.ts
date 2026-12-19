import { shops, directoryOrder, spend, balance, type State } from "./data";
import { removeButton, travel } from "./neighbours";
import { effect } from "./audio";
import { cam, draw, renderer, held } from "./world";
import { ice, dial, plan } from "./toys";
import { covers } from "./art";
const ui = document.querySelector("aside")!;
const mini = document.createElement("canvas");
mini.id = "mini";
mini.width = 500;
mini.height = 640;
mini.hidden = true;
document.body.append(mini);
const btn = (id: string, v: string) =>
  '<button data-id="' + id + '">' + v + "</button>";
const time = () => performance.now() / 1000;
let archive = false,
  alarm = -1,
  duration = 30,
  press = -1,
  control = "",
  windTime = 0;
const bell = document.createElement("article");
bell.id = "alarm";
document.body.append(bell);
let id = -1,
  app = false,
  goal = shops.length,
  guiding = false,
  started = -1,
  heat = 0,
  braked = -1,
  result = "",
  roundBest = Infinity;
let running = -1,
  elapsed = 0,
  blind = false,
  winding = 0,
  seconds = 0,
  lastTick = 0;
let exposure = -1,
  frame = 0,
  album = "",
  strip = document.createElement("canvas");
strip.width = 440;
strip.height = 960;
export function removeTool(i: number) {
  if (i === 3) {
    alarm = running = -1;
    elapsed = 0;
    blind = false;
    bell.textContent = "";
  }
  if (i === 0) guiding = false;
}
export function resetTools() {
  alarm = -1;
  bell.textContent = "";
  goal = shops.length;
  guiding = false;
  running = started = exposure = -1;
  elapsed = seconds = winding = 0;
  blind = false;
  result = album = "";
  id = -1;
}
function photo(booth: boolean, n = 0, s?: State) {
  const old = cam.position.clone(),
    angle = cam.rotation.clone(),
    visible = held.visible;
  held.visible = false;
  if (booth) {
    cam.position.set(0, 1.58, 10.48);
    cam.rotation.set(-0.045, [0, 0.61, -0.61][n], 0, "YXZ");
  }
  draw();
  const el = document.createElement("canvas");
  el.width = booth ? 400 : 800;
  el.height = booth ? 280 : Math.round(800 / cam.aspect);
  const c = el.getContext("2d")!,
    src = renderer.domElement;
  const scale = Math.max(el.width / src.width, el.height / src.height);
  c.drawImage(
    src,
    (el.width - src.width * scale) / 2,
    (el.height - src.height * scale) / 2,
    src.width * scale,
    src.height * scale
  );
  if (booth && s) {
    c.translate(37 + n * 78, 221);
    c.rotate([-0.21, 0.13, -0.09][n]);
    c.fillStyle = "#fff1c8";
    c.fillRect(0, 0, 178, 92);
    c.fillStyle = "#23335a";
    c.font = "italic 18px Georgia";
    c.fillText(
      ["I’ve got the pizza.", "You pick the movie.", "No submarines. — Jo"][n],
      8,
      24,
      162
    );
    const film = s.adult
      ? s.tape >= 0
        ? s.tape
        : s.carry
      : s.rental >= 0
        ? s.rental
        : s.carry;
    if (film >= 0)
      c.drawImage(covers[film][0].image, n === 2 ? -78 : 175, -47, 76, 114);
  }
  cam.position.copy(old);
  cam.rotation.copy(angle);
  held.visible = visible;
  draw();
  return el;
}
function flash() {
  effect("flash");
  ui.animate([{ filter: "brightness(3)" }, { filter: "none" }], {
    duration: 240,
  });
}
export function keepsakes(s: State) {
  return (
    (s.strip ? btn("old", "Strip · 1998") : "") +
    (s.recent ? btn("recent", "Strip · 2026") : "")
  );
}
export function openTool(s: State, i: number, digital: boolean, view = "") {
  archive = !!view;
  if (id === 3 && !app) {
    running = -1;
    elapsed = 0;
    blind = false;
  }
  id = i;
  app = digital;
  album = view;
  if (id === 1) {
    started = -1;
    result = "";
  }
  paint(s);
}
function age(s: State) {
  return s.adult ? "2026" : "1998";
}
function paint(s: State) {
  const cost = (v: string) =>
    s.adult ? "Free" : v + "   ·   $" + (balance(s) / 100).toFixed(2) + " left";
  let h = "",
    title = [
      "Plan de poche",
      "★ VERGLAS ★",
      "Photo Minute",
      "Orée   /   17 rubis",
    ][id];
  if (app) title = shops[id].app;
  if (id === 0) {
    h =
      travel(s, app) +
      '<canvas width="500" height="640"></canvas><div class="dest">' +
      [...shops.map((a) => a.name), "Bus stop"]
        .map((n, j) => btn("go" + j, (goal === j ? "✓ " : "") + n))
        .join("") +
      "</div>" +
      btn("guide", guiding ? "Put away" : "Keep in view");
    if (!app) s.pocket = true;
  }
  if (id === 1) {
    h =
      '<canvas width="600" height="400"></canvas><output></output>' +
      btn(
        "brake",
        started < 0
          ? app
            ? "Retry / Start"
            : "Play · " + cost("25¢")
          : "BRAKE   ·   Space"
      ) +
      "<small>Four stops in 20 s. Tap once per stop.<br>Line up the doors with the yellow stripe.</small>";
  }
  if (id === 2) {
    if (exposure >= 0)
      h = '<div class="slot"><img class="strip"></div><output></output>';
    else {
      const img =
        album === "old"
          ? s.strip
          : album === "recent"
            ? s.recent
            : album === "snap"
              ? s.snap
              : "";
      h = img
        ? '<img class="' +
          (album === "snap" ? "snap" : "strip") +
          (s.adult && album === "old" ? " aged" : "") +
          '" src="' +
          img +
          '"><br>'
        : "";
      if (app)
        h +=
          btn("snap", "Shoot") +
          btn("match", "1998 angle") +
          (s.snap && album !== "snap" ? btn("showPic", "Last photo") : "");
      if (!archive && !app) h += btn("pose", "Three poses · " + cost("$2"));
      if (!archive) h += keepsakes(s);
    }
  }
  if (id === 3) {
    h =
      (app ? "" : '<canvas width="600" height="600"></canvas>') +
      "<output></output>";
    if (!app) h += btn("wind", "Wind ↻");
    else
      h +=
        '<div><input aria-label="Seconds" type="number" min="1" max="3600" value="' +
        duration +
        '"> s ' +
        btn("alarm", alarm < 0 ? "Set timer" : "Cancel") +
        '<small id="count"></small></div>';
    if (app || winding > 0)
      h +=
        btn("push", running >= 0 ? "Stop" : elapsed ? "Resume" : "Start") +
        btn("zero", "Reset") +
        btn("blind", "Blind 10 s");
    else h += "<small>Turn the crown to start the movement</small>";
  }
  ui.className = (app ? "phone " : "") + "tool t" + id;
  ui.innerHTML =
    "<strong>" +
    title +
    "</strong>" +
    h +
    '<div id="feedback"></div>' +
    (app ? btn("home", "Home") : "") +
    btn("close", "Close") +
    (app ? removeButton(id) : "");
  if (id === 3 && !app) {
    ui.querySelector("canvas")!.onclick = (e) => {
      const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
      const u = (e.clientX - rect.left) / rect.width,
        v = (e.clientY - rect.top) / rect.height;
      if (u < 0.81) return;
      if (Math.abs(v - 0.5) < 0.095)
        ui.querySelector<HTMLButtonElement>("[data-id=wind]")!.click();
      else if (winding)
        ui.querySelector<HTMLButtonElement>(
          v < 0.5 ? "[data-id=push]" : "[data-id=zero]"
        )!.click();
    };
    const reset = ui.querySelector<HTMLButtonElement>("[data-id=zero]");
    if (reset) reset.disabled = running >= 0;
  }
  if (id === 0) {
    ui.querySelector("canvas")!.onclick = (e) => {
      const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
      const u = (e.clientX - rect.left) / rect.width,
        v = (e.clientY - rect.top) / rect.height;
      const index =
        v > 0.9
          ? shops.length
          : directoryOrder[
              2 * Math.floor((v * 640 - 41) / 96) + Number(u > 0.5)
            ]?.i;
      if (v > 0.9 || u < 0.32 || u > 0.68)
        ui.querySelector<HTMLButtonElement>(
          "[data-id=go" + index + "]"
        )?.click();
    };
  }
}
function brake(t: number) {
  if (braked >= 0 || started < 0) return;
  braked = Math.min(5, t - started - heat * 5);
  effect("brake");
}
function distance(t: number) {
  const v = [132, 150, 125, 143][heat],
    slide = [2, 2.4, 1.7, 2.2][heat];
  if (braked < 0) return v * t;
  const d = Math.max(0, Math.min(t - braked, slide));
  return v * (braked + d - (d * d) / (2 * slide));
}
function finish(s: State) {
  const error = distance(5) - 500,
    score = Math.round(Math.abs(error) * 5);
  roundBest = Math.min(score, roundBest);
  if (s.best < 0 || score < s.best) s.best = score;
  result = score ? score + " cm " + (error < 0 ? "short" : "past") : "Perfect!";
  braked = -1;
  heat++;
  effect("chime");
}
export function toolAction(a: string, s: State, save: () => void) {
  const t = time();
  if (["old", "recent", "showPic"].includes(a))
    album = a === "showPic" ? "snap" : a;
  if (a.startsWith("trip")) {
    s.destination = +a.slice(-1);
    effect(app ? "chime" : "print");
  }
  if (a.startsWith("go")) {
    goal = Number(a.slice(2));
    effect(app ? "chime" : "fold");
    if (app) guiding = true;
  }
  if (a === "guide") guiding = !guiding;
  if (a === "brake") {
    if (started >= 0) {
      brake(t);
      ui.querySelector("[data-id=brake]")!.textContent = "Sliding…";
      return;
    }
    if (!spend(s, 25)) return short();
    started = t;
    heat = 0;
    braked = -1;
    roundBest = Infinity;
    result = "";
    effect("coin");
  }
  if (a === "pose") {
    if (exposure >= 0) return;
    if (!spend(s, 200)) return short();
    exposure = t;
    frame = 0;
    const c = strip.getContext("2d")!;
    c.fillStyle = "#fff8e8";
    c.fillRect(0, 0, 440, 960);
    c.fillStyle = "#6e392d";
    c.font = "bold 20px monospace";
    c.fillText("PHOTO MINUTE   •   18 XII " + age(s), 32, 938);
    effect("coin");
  }
  if (a === "snap" || a === "match") {
    s.snap = photo(a === "match").toDataURL("image/jpeg", 0.86);
    album = "snap";
    flash();
  }
  if (a === "alarm") {
    duration = Math.min(
      3600,
      Math.max(1, Number(ui.querySelector("input")!.value) || 30)
    );
    alarm = alarm < 0 ? t + duration : -1;
  }
  if (a === "wind") {
    if (!s.adult) s.wound = true;
    if (!winding) windTime = t;
    winding += 1;
    effect("ratchet");
  }
  if (["wind", "push", "zero", "blind"].includes(a)) {
    press = t;
    control = a;
  }
  if (a === "zero" && running >= 0 && !app) return;
  if (a === "push" || a === "blind" || a === "zero") {
    if (a !== "push") {
      blind = a === "blind";
      running = blind ? t : -1;
      elapsed = 0;
    } else if (running < 0) running = t;
    else {
      elapsed += t - running;
      running = -1;
    }
    effect(app ? "chime" : "push");
  }
  save();
  paint(s);
  function short() {
    ui.querySelector("#feedback")!.textContent = "Keep $3.49 for the rental.";
  }
}
export function toolFrame(
  s: State,
  active: boolean,
  walking: boolean,
  save: () => void
) {
  const t = time(),
    { x, z } = cam.position;
  mini.hidden = !walking || !guiding;
  if (!mini.hidden)
    plan(mini.getContext("2d")!, x, z, goal, !s.apps.includes(0), s.apps);
  if (exposure >= 0) {
    const dt = t - exposure;
    if (frame < 3 && dt > frame * 0.92 + 0.47) {
      strip
        .getContext("2d")!
        .drawImage(photo(true, frame, s), 20, 20 + frame * 300);
      frame++;
      if (active && id === 2) {
        ui.querySelector("img")!.src = strip.toDataURL("image/jpeg", 0.84);
        flash();
      }
      if (frame === 3) {
        s[s.adult ? "recent" : "strip"] = strip.toDataURL("image/jpeg", 0.84);
        save();
        effect("print");
      }
    }
    if (active && id === 2) {
      const img = ui.querySelector("img")!;
      img.style.clipPath =
        "inset(0 0 " + Math.max(0, 100 - (dt - 2.5) * 70) + "% 0)";
      ui.querySelector("output")!.textContent =
        frame === 3 ? "Developing…" : frame + 1 + " / 3";
    }
    if (frame === 3 && dt > 4.1) {
      exposure = -1;
      if (active && id === 2) {
        album = s.adult ? "recent" : "old";
        paint(s);
      }
    }
  }
  if (alarm >= 0 && t >= alarm) {
    alarm = -1;
    effect("chime");
    bell.textContent = "Timer · " + duration + " s";
    setTimeout(() => (bell.textContent = ""), 3000);
    if (active && id === 3 && app) paint(s);
  }
  if (!active) return;
  const c = ui.querySelector("canvas")?.getContext("2d")!,
    out = ui.querySelector("output")!;
  if (id === 0) plan(c, x, z, goal, !app, s.apps);
  if (id === 1) {
    while (started >= 0 && t - started >= 5 * (heat + 1)) {
      finish(s);
      save();
      ui.querySelector("[data-id=brake]")!.textContent = "BRAKE · Space";
      if (heat === 4) {
        started = -1;
        result = "Round best " + roundBest + " cm";
        paint(s);
        return;
      }
    }
    let dt = started < 0 ? 0 : t - started - heat * 5;
    ice(c, started < 0 ? 360 + Math.sin(t) * 54 : distance(dt), t, braked >= 0);
    out.textContent =
      (started < 0
        ? ""
        : heat + 1 + "/4   " + Math.ceil(20 - (t - started)) + " s   ") +
      result +
      (s.best >= 0 ? "   •   Best " + s.best + " cm" : "");
  }
  if (id === 3) {
    const v = elapsed + (running < 0 ? 0 : t - running),
      hidden = blind && running >= 0;
    if (!app) {
      if (winding) {
        if (t - lastTick > 0.2) {
          effect("tick");
          lastTick = t;
        }
        seconds = Math.floor((t - windTime) * 5) / 5;
      }
      dial(
        c,
        v,
        seconds,
        !!winding,
        s.adult && s.wound,
        hidden,
        control,
        Math.min(1, (t - press) * 3)
      );
    } else if (alarm >= 0) {
      ui.querySelector("#count")!.textContent =
        (alarm - t).toFixed(2) + " s remaining";
    }
    out.textContent = hidden
      ? "Stop at ten…"
      : (app || running < 0 ? v.toFixed(3) + " s" : "") +
        (blind && running < 0
          ? "   /   " + Math.abs(10 - v).toFixed(3) + " s off"
          : "");
  }
}
