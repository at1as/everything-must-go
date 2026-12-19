import type { State } from "./data";
import { say } from "./language";
import { effect, demo } from "./audio";

// The display stock, counter and phone use the same models and crate order.
export const stereos = [
  { model: "Onde 60", trim: "#65f1e1", price: 8900 },
  { model: "Duo 90", trim: "#ff779d", price: 13900 },
  { model: "Nova 120", trim: "#ffd04e", price: 21900 },
];
export const produce = [
  { name: () => say("Apples", "Pommes"), price: 79, color: "#d52e2d" },
  { name: () => say("Carrots", "Carottes"), price: 59, color: "#ff7618" },
  { name: () => say("Potatoes", "Patates"), price: 39, color: "#db9e56" },
];

type Button = (id: string, text: string, disabled?: boolean) => string;
function stereo(s: State, digital: boolean, button: Button) {
  const { model, trim } = stereos[s.stereo];
  const sound = [
    say("Clear vocals", "Voix claires"),
    say("Wide stereo", "Son panoramique"),
    say("Deep bass", "Basses profondes"),
  ][s.stereo];
  const bars = Array.from({ length: 16 }, (_, k) =>
    '<i style="--level:' + (25 + (k * 47 + s.stereo * 28) % 76) +
    '%;--delay:-' + (k * 23 % 60) + 'ms"></i>'
  ).join("");
  const home = s.homeStereo === s.stereo;
  return `
    <div class="deck" style="--trim:${trim}">
      <div class="receiver">
        <b>${model}</b>
        <div class="levels" aria-hidden="true">${bars}</div>
        <div class="cassette"></div>
      </div>
    </div>
    <div class="choices">${stereos.map(({model}, j) =>
      button("listen" + j, (s.stereo === j ? "✓ " : "") + model)
    ).join("")}</div>
    <small>${sound} · ${digital
      ? say("Home audio", "Audio résidentiel")
      : say("Sacha’s demo tape", "Cassette de démo de Sacha")}</small>
    ${button("playDemo", "▶ " + say("Play demo", "Écouter la démo"))}
    ${!digital ? "" : home
      ? "<blockquote>" + model + say(" is playing in your kitchen.", " joue dans ta cuisine.") + "</blockquote>"
      : button("takeHome", say("Take home", "Emporter"))}`;
}

// Small original illustrations for the crate labels and the folded paper bag.
const drawings = [
  '<path fill="#b71f22" d="M31 17C3 3 4 45 23 55Q31 52 40 55C58 48 62 5 31 17"/><ellipse cx="21" cy="30" rx="11" ry="14" fill="#f3432e"/><path d="M31 21L28 7" stroke="#603725" stroke-width="4"/><ellipse cx="40" cy="10" rx="11" ry="5" transform="rotate(-30 40 10)" fill="#468135"/>',
  '<path fill="#47833b" d="M35 21L39 1L45 13L58 3L53 17L64 18L48 27"/><path fill="#ff8018" d="M5 60L29 17Q44 8 50 31Z"/><path d="M32 21L39 28M23 34L28 38" stroke="#cf491a" stroke-width="4"/>',
  '<path fill="#c08643" d="M9 34Q15 6 36 9C64 11 59 39 47 49C29 65 0 56 9 34"/><ellipse fill="#ecb86c" cx="31" cy="29" rx="21" ry="16" transform="rotate(-34 31 29)"/><path d="M22 25h3M30 39h4M40 20h3" stroke="#99512a" stroke-width="4"/>',
];
const fruit = (j: number) =>
  '<svg aria-hidden="true" viewBox="0 0 64 64">' + drawings[j] + "</svg>";
function groceries(s: State, digital: boolean, button: Button) {
  const packed = (j: number) => !!(s.bag & (1 << j));
  const dishes = [
    say("What’s for supper?", "Qu’est-ce qu’on mange pour souper ?"),
    say("Baked apples with maple syrup", "Pommes au four au sirop d’érable"),
    say("Honey-glazed carrots", "Carottes glacées au miel"),
    say("Carrot and apple slaw", "Salade de carottes et de pommes"),
    say("Crispy roast potatoes", "Patates rôties croustillantes"),
    say("Apple and potato pancakes", "Galettes aux pommes et aux patates"),
    say("Carrot and potato soup", "Potage aux carottes et aux patates"),
    say("Winter stew with apples", "Ragoût d’hiver aux pommes"),
  ];
  const ingredients = produce.map(({name}, j) => packed(j) ? name() : "");
  return `
    <div class="crates">${produce.map(({name}, j) =>
      button("crate" + j, fruit(j) + (packed(j) ? "✓ " : "+ ") + name())
    ).join("")}</div>
    <div class="supper">
      <div class="sack">${ingredients.map((v, j) => v ? fruit(j) : "").join("")}</div>
      <small>${ingredients.filter(Boolean).join(" · ") || say("Empty bag", "Sac vide")}</small>
      <b>${dishes[s.bag]}</b>
    </div>
    ${s.bag ? button("emptyBag", say("Empty the bag", "Vider le sac")) : ""}
    ${!digital || !s.bag ? "" : s.deliveredBag === s.bag
      ? "<blockquote>" + say("At your door. Still cold from outside.", "À ta porte. Le sac est encore froid.") + "</blockquote>"
      : button("deliverBag", say("Deliver bag", "Faire livrer"))}`;
}
export function market(s: State, i: number, digital: boolean, button: Button) {
  return (i === 12 ? stereo : groceries)(s, digital, button);
}
export function marketAction(s: State, i: number, action: string) {
  if (i === 12) {
    if (action === "takeHome") s.homeStereo = s.stereo;
    else if (action.startsWith("listen")) s.stereo = Number(action.slice(-1));
    demo(s.stereo);
  } else if (action === "deliverBag") {
    s.deliveredBag = s.bag;
    effect("chime");
  } else if (action === "emptyBag" || action.startsWith("crate")) {
    if (action === "emptyBag") s.bag = 0;
    else s.bag ^= 1 << Number(action.slice(-1));
    effect("bag");
  }
}
