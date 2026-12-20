import { directoryOrder, shops } from "./data";
import { appName, language, shopName } from "./language";
import { places, signPoint } from "./world";
import { foldChime } from "./audio";

const layer = document.createElement("canvas");
layer.id = "wave";
layer.hidden = true;
document.getElementById("walk")!.appendChild(layer);
const c = layer.getContext("2d")!;
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
function ease(f: number) {
  f = Math.max(0, Math.min(1, f));
  return f * f * (3 - 2 * f);
}
const signs = shops.map(() => {
  const sign = document.createElement("canvas");
  sign.width = 1024;
  sign.height = 156;
  return sign;
});
let painted = "";
type Flight = {
  i: number;
  row: number;
  add: boolean;
  delay: number;
  sounded: boolean;
  phase: number;
};
let flights: Flight[] = [];
export const folding = () => flights.length > 0;
let elapsed = 0;
const rowTime = 1.15;
export function waveZoom() {
  if (!flights.length) return 0;
  const duration = flights.at(-1)!.delay + 1.72;
  return 4 * Math.sin(Math.PI * elapsed / duration) ** 2;
}

export function startWave(apps: number[], undo: boolean) {
  // Every changed gate travels between its actual endpoints. If the chosen
  // return was already closed before the wave, that one travels against it.
  elapsed = 0;
  const order = undo ? directoryOrder.slice().reverse() : directoryOrder;
  flights = [];
  let lastRow = -1, rowStart = 0.32;
  for (const {i, z} of order) {
    const add = apps.includes(i);
    if (add === !!places[i].progress) continue;
    const row = (z - directoryOrder[0].z) / 6;
    if (row !== lastRow && lastRow >= 0) rowStart += rowTime;
    const delay = rowStart + (row === lastRow ? 0.16 : 0);
    flights.push({i, row, add, delay, sounded: false, phase: 0});
    lastRow = row;
  }
}

export function stopWave() {
  flights = [];
  layer.hidden = true;
  for (const tile of document.querySelectorAll("#pocket .arriving, #pocket .leaving"))
    tile.classList.remove("arriving", "leaving");
}

// The game clock drives gate, chime, flight and slot together, including
// after a pause. Reduced motion makes a single quiet change of light.
export function advanceWave(time: number, reduced: boolean) {
  elapsed = time;
  let done = true;
  for (const f of flights) {
    const t = time - (reduced ? 0 : f.delay);
    if (t >= 0 && !f.sounded) {
      if (!reduced || f === flights[0]) foldChime(f.i, f.row, f.add);
      f.sounded = true;
    }
    const gate = ease(t / (reduced ? 0.28 : 1.12));
    places[f.i].progress = f.add ? gate : 1 - gate;
    f.phase = reduced ? 1 : Math.max(0, Math.min(1, (t - 0.04) / 1.38));
    // Hold the completed phone in the same frame as the dark hall before
    // lowering it for the quiet pause.
    if (gate < 1 || (!reduced && t < 1.72)) done = false;
  }
  if (done) stopWave();
  return done;
}

export function drawWave(pocket: HTMLElement, reduced: boolean) {
  layer.hidden = reduced;
  if (reduced) return;
  if (painted !== language) {
    for (const {i} of shops) places[i].lettering.copy(signs[i].getContext("2d")!);
    painted = language;
  }
  const w = innerWidth, h = innerHeight, scale = Math.min(2, devicePixelRatio);
  if (layer.width !== Math.round(w * scale) || layer.height !== Math.round(h * scale)) {
    layer.width = Math.round(w * scale);
    layer.height = Math.round(h * scale);
  }
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, w, h);
  // Give each pair of shops a full beat. The two lines name the real
  // destination of each sign, even for a partial reversal or a language switch.
  const current = flights.filter(f => elapsed >= f.delay).at(-1);
  if (current) {
    const pair = flights.filter(f => f.row === current.row);
    const step = Math.min(30, Math.max(21, h * 0.033));
    const bottom = h - Math.max(15, h * 0.04);
    const shade = c.createLinearGradient(0, bottom - 3.6 * step, 0, h);
    shade.addColorStop(0, "transparent");
    shade.addColorStop(1, "rgba(6,10,18,.94)");
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.font = "600 " + Math.round(step * .7) + "px system-ui";
    c.shadowColor = "#000";
    c.shadowBlur = 5;
    for (const [j, {i, add}] of pair.entries()) {
      const source = add ? shopName(i) : appName(i);
      const target = add ? appName(i) : shopName(i);
      c.fillStyle = shops[i].color;
      c.fillText(source + "  →  " + target, w / 2, bottom - (pair.length - j - 1) * step, w * .87);
    }
    c.shadowBlur = 0;
  }
  const across = pocket.offsetWidth > pocket.offsetHeight;
  for (const {i, phase, add} of flights) {
    const tile = pocket.querySelector<HTMLElement>('[data-slot="' + i + '"] i')!;
    tile.classList.toggle("arriving", add && phase < 1);
    tile.classList.toggle("leaving", !add && !phase);
    if (!phase || phase === 1) continue;
    const box = tile.getBoundingClientRect();
    const { side, mark, color } = shops[i];
    const src = signPoint(i);
    const dest = {x: box.left + box.width / 2, y: box.top + box.height / 2};
    // Two streams of lightbox lettering fan out from the métro, then crease
    // into squares. The left stream crosses above the right on a laptop.
    const crest = {
      x: w * (0.5 + side * (across ? 0.24 : 0.22)),
      y: Math.max(84, h * (across ? w < 500 ? 0.19 : 0.26 : side < 0 ? 0.18 : 0.30)),
    };
    function point(t: number) {
      if (t < 0.34) {
        const k = 1 - (1 - t / 0.34) ** 2;
        return {x: mix(src.x, crest.x, k), y: mix(src.y, crest.y, k)};
      }
      const u = ease((t - 0.34) / 0.66), bow = Math.sin(u * Math.PI);
      return {
        x: mix(crest.x, dest.x, u) + bow * (across ? side * w * 0.09 : 0),
        y: mix(crest.y, dest.y, u) - bow * (across ? 0 : h * (side < 0 ? 0.16 : 0.044)),
      };
    }
    const t = add ? phase : 1 - phase;
    const {x,y} = point(t);
    const glow = Math.min(1, 5 * Math.sin(phase * Math.PI));
    c.save();
    c.strokeStyle = color;
    c.lineCap = "round";
    c.lineWidth = Math.min(w / 290, 4);
    let prev = {x,y};
    c.fillStyle = color;
    for (let k = 1; k <= 23; k++) {
      const tail = k / 24;
      const p = point(t + (add ? -1 : 1) * tail * Math.min(0.19, phase));
      c.globalAlpha = (1 - tail) * glow;
      const a = 7 * tail + phase * 3 + i;
      const r = 4 * (1 - tail);
      c.globalAlpha *= 0.48;
      c.beginPath();
      c.moveTo(prev.x, prev.y);
      c.lineTo(p.x, p.y);
      c.stroke();
      prev = p;
      c.globalAlpha = (1 - tail) * glow;
      c.beginPath();
      c.arc(p.x + Math.sin(a * 7) * tail * 12, p.y + Math.cos(a * 5) * tail * 17, r, 0, 2*Math.PI);
      c.fill();
      c.fillStyle = k % 3 ? color : "#fff6cc";
    }
    c.globalAlpha = 1;
    c.translate(x,y);
    c.rotate(side * (0.20 * ease((t - 0.36) / 0.24) - 0.07) * Math.sin(t * Math.PI));
    const crease = ease((t - 0.34) / 0.21);
    const size = mix(Math.min(w * 0.123, 64), box.width, ease((t - 0.58) / 0.42));
    const width = mix(Math.min(w * 0.46, 258) * (0.12 + 0.88 * ease(t / 0.23)), size, crease);
    const height = mix(width * 0.16, size, crease);
    c.shadowColor = color;
    c.shadowBlur = 21 * glow;
    if (crease < 1) {
      c.drawImage(signs[i], -width/2, -height/2, width, height);
    }
    if (crease) {
      c.globalAlpha = crease;
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(-width/2, -height/2, width, height, height * 0.27);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#18202b";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = (size * 0.63) + "px Arial";
      c.fillText(mark, 0, 1);
    }
    c.restore();
  }
}
