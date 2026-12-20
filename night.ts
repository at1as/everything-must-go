import { filmFrames, type State } from "./data";
import { effect } from "./audio";
import { say, shopName } from "./language";
import { feature, project, coats } from "./snow";

type Button = (id: string, text: string, disabled?: boolean) => string;
const seats = ["D6", "D7", "D8"];
let playing = false;
let remainder = 0;

export function stopFilm() {
  playing = false;
  remainder = 0;
}
function playLabel(s: State) {
  return playing ? say("Ⅱ Pause", "Ⅱ Pause")
    : s.filmFrame === filmFrames ? say("↻ Watch again", "↻ Revoir")
    : s.filmFrame ? say("▶ Resume", "▶ Reprendre")
    : say("▶ Play", "▶ Lecture");
}

function cinema(s: State, digital: boolean, button: Button) {
  const row = seats.map((n,j) => button("seat" + j,
    '<i aria-hidden="true"></i>' + (j === s.seat ? "✓ " : "") + n)).join("");
  const stub = s.seat < 0 ? "" :
    '<div class="stub"><strong>' + shopName(14) + '</strong><span>' +
      say("Fri · 7:15 pm", "Ven · 19 h 15") + '</span><b>' + seats[s.seat] + '</b></div>';
  return '<div class="feature"><b>' + feature() + '</b> · 1998 · 12 s</div>' +
    '<div class="projector"><canvas id="screening" width="800" height="360" aria-label="' +
      say("A train crossing Montréal in the snow", "Un train traverse Montréal sous la neige") +
    '"></canvas><progress max="' + filmFrames + '" value="' + s.filmFrame + '"></progress></div>' +
    (digital ? (s.seat < 0 ? "" : '<small>' + say("Your seat at Starlight", "Ta place au cinéma Étoile") +
      ' · ' + seats[s.seat] + '</small>') :
      '<small>' + say("Choose a seat · Row D", "Choisis ta place · Rangée D") +
      '</small><div class="seats">' + row + '</div>' + stub) +
    (digital || s.seat >= 0 ? button("filmPlay", playLabel(s)) : "");
}

function drawFrame(s: State) {
  const view = document.querySelector<HTMLCanvasElement>("#screening")!;
  // The first still shows the train. Playing starts on the empty bridge.
  project(view.getContext("2d")!, s.filmFrame || (playing ? 0 : 63));
  view.nextElementSibling!.setAttribute("value", String(s.filmFrame));
}

export function filmTick(s: State, dt: number, save: () => void) {
  if (!playing) return;
  remainder += dt * 12;
  if (remainder < 1) return;
  s.filmFrame = Math.min(filmFrames, s.filmFrame + Math.floor(remainder));
  remainder %= 1;
  drawFrame(s);
  if (s.filmFrame === filmFrames) {
    stopFilm();
    document.querySelector('[data-id="filmPlay"]')!.textContent = playLabel(s);
    save();
  }
}

function boutique(s: State, digital: boolean, button: Button) {
  const {color,shadow,trim} = coats[s.coat];
  const saved = s.coat === s.savedCoat;
  const fabric = [
    say("Wool · Double breasted", "Laine · Boutonnage croisé"),
    say("Parka · Fleece lining", "Parka · Doublure en molleton"),
    say("Quilted · High collar", "Matelassé · Col montant")
  ][s.coat];
  const motif = s.coat === 0
    ? '<path d="M61 37L110 127V203H58Z" fill="#34071d25"/>'
    : s.coat === 1 ? '<path stroke="'+trim+'" stroke-width="7" d="M54 109H145"/>'
    : '<path stroke="'+shadow+'" stroke-width="2" fill="none" d="M51 73H149M53 93H147M54 113H146M51 133H149M47 153H153M44 173H156M40 193H160"/>';
  const buttons = [87,112,137,162].map(y=>
    (s.coat===0 ? [86,114] : [100]).map(x =>
      '<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+trim+'" stroke="'+shadow+'"/>').join("")).join("");
  const drawing = `<svg viewBox="0 0 200 230" aria-hidden="true">
    <path d="M84 39V15Q100 1 116 15V39" fill="#b08360"/>
    <path fill="${shadow}" d="M44 52L11 164L37 175L60 110H140L163 175L189 164L156 52L110 31H90Z"/>
    <path fill="${color}" d="M41 52L8 155L35 166L60 84L38 202Q100 217 162 202L140 84L165 166L192 155L159 52L115 30H85Z"/>
    ${motif}
    <path stroke="${shadow}" stroke-width="3" fill="none" d="M59 86L57 61M141 86L143 61M68 137L54 154M132 137L146 154M100 65V209"/>
    <path fill="${shadow}" d="M82 31L100 91L118 31Z"/>
    <path fill="${trim}" d="M81 23L60 48L75 54L70 65L100 89ZM119 23L140 48L125 54L130 65L100 89Z"/>
    ${buttons}
    <path fill="${trim}" d="M58 127l2 5 6 1-5 4 1 5-4-3-5 3 1-5-5-4 6-1Z"/>
    </svg>`;
  return '<div class="tailor">' + drawing + '<b>' + fabric + '</b></div>' +
    '<div class="swatches">' + coats.map(({ name, color },j) =>
      button("coat" + j, '<i style="background:'+color+'"></i>'+(j===s.coat?"✓ ":"")+name())).join("") +
    '</div>' + (digital
      ? button("wish", saved ? say("♥ Saved to favourites", "♥ Dans tes favoris") : say("♡ Save to favourites", "♡ Ajouter aux favoris"))
      : '<small>' + say("Pick a coat. Inès will model it in the window.", "Choisis un manteau. Inès le portera dans la vitrine.") + '</small>');
}

export function nightShop(s: State, i: number, digital: boolean, button: Button) {
  return (i === 14 ? cinema : boutique)(s, digital, button);
}
export function nightAction(s: State, i: number, action: string) {
  const slot = Number(action.slice(-1));
  if (i === 14 && /^seat[012]$/.test(action)) {
    s.seat = slot;
    effect("stamp",14);
  } else if (i === 14 && action === "filmPlay") {
    if (s.filmFrame === filmFrames) s.filmFrame = 0;
    playing = !playing;
    effect("push");
  } else if (i === 15 && /^coat[012]$/.test(action)) {
    s.coat = slot;
    effect("fold");
  } else if (i === 15 && action === "wish") {
    s.savedCoat = s.savedCoat === s.coat ? -1 : s.coat;
    effect("tick");
  }
}
export function showPicks(s: State, i: number) {
  if (i === 14) drawFrame(s);
  document.querySelectorAll("aside .seats button, aside .swatches button").forEach((el, k) =>
    el.setAttribute("aria-pressed",String(k === (i === 14 ? s.seat : s.coat))));
}
