import { translatedArt, print } from "./art";
import { say, dollars } from "./language";
import type { State } from "./data";
import { effect } from "./audio";

const titles = [
  ["Polar Night", "Nuit polaire"],
  ["Lake Zero", "Lac Zéro"],
  ["Orbital 76", "Orbital 76"],
] as const;
export const gameTitle = (i: number) => say(titles[i][0], titles[i][1]);
export const jackets = titles.map((_, i) =>
  translatedArt(360, 470, (c) => {
    const ink = "#111733",
      light = ["#ffca65", "#ffefe1", "#ffd4ac"][i];
    const sky = c.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, ["#23185a", "#073450", "#861947"][i]);
    sky.addColorStop(1, ["#6dc6ea", "#4ce5bd", "#ff993c"][i]);
    c.fillStyle = sky;
    c.fillRect(0, 0, 360, 470);
    const disc = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    };
    for (let k = 0; k < 75; k++)
      disc((k * 79) % 360, (k * k * 7) % 420, 1 + (k % 2), "#fff7");
    disc(213, 213, 99, light);
    if (!i) {
      for (let j = 0; j < 6; j++) {
        let x = j * 66 - 10,
          y = 285 - 70 * Math.sin(j * 3.8);
        c.fillStyle = ink;
        c.fillRect(x, y, 65, 220);
        c.fillRect(x + 16, y - 20, 12, 30);
        for (let a = 0; a < 12; a++) {
          c.fillStyle = (a + j) % 3 ? light : "#364376";
          c.fillRect(
            x + 9 + (a % 3) * 18,
            y + 13 + Math.floor(a / 3) * 30,
            11,
            17
          );
        }
      }
      disc(129, 176, 23, ink);
      disc(129, 190, 26, ink);
      for (let x of [112, 141]) {
        c.fillRect(x, 148, 7, 15);
        disc(x + 3, 174, 4, light);
      }
    } else if (i === 1) {
      for (let j = 0; j < 13; j++) {
        c.fillStyle = j % 2 ? ink : "#257692";
        c.beginPath();
        c.moveTo(j * 38 - 110, 320);
        c.lineTo(j * 38, 145 + 105 * Math.abs(Math.sin(j)));
        c.lineTo(j * 38 + 80, 320);
        c.fill();
      }
      for (let j = 0; j < 22; j++) {
        c.fillStyle = j % 2 ? light : ink;
        c.fillRect((j * 47) % 330, 322 + j * 4, 80, 2);
      }
    } else {
      c.translate(180, 260);
      c.rotate(-0.44);
      for (let j = 0; j < 5; j++) {
        c.strokeStyle = ink;
        c.lineWidth = 7;
        c.beginPath();
        c.ellipse(0, 0, 190 - j * 6, 36 + j * 8, 0, 0, 7);
        c.stroke();
      }
      disc(-50, 0, 66, ink);
      disc(-40, -8, 47, "#ff6836");
      disc(-30, -19, 32, light);
      c.resetTransform();
    }
    c.fillStyle = ink;
    c.fillRect(0, 418, 360, 52);
    print(c, gameTitle(i), 180, 86, 60, light, "Georgia", 332);
    print(
      c,
      "PC   /   CD-ROM     •     1998",
      180,
      451,
      21,
      "white",
      "monospace"
    );
  })
);
type Button = (a: string, t: string) => string;
let back = false,
  ticket = 0,
  moves = -1,
  windows = 0;
export function resetNord() {
  back = false;
  ticket = 0;
  moves = -1;
}
function toggle(n: number) {
  for (let j = 0; j < 9; j++)
    if (
      Math.abs((n % 3) - (j % 3)) +
        Math.abs(Math.floor(n / 3) - Math.floor(j / 3)) <=
      1
    )
      windows ^= 1 << j;
}
export function nordAction(s: State, a: string) {
  let sound = "fold";
  if (a.startsWith("choice")) {
    s.game = Number(a.slice(6));
    back = false;
    moves = -1;
  }
  if (a === "turn") back = !back;
  if (a === "demo") {
    moves = 0;
    windows = 511;
    for (const n of [
      [0, 4, 8],
      [1, 3, 7, 8],
      [0, 2, 3, 5, 7],
    ][s.game])
      toggle(n);
    sound = "coin";
  }
  if (a.startsWith("pane") && moves >= 0 && windows !== 511) {
    toggle(+a.slice(4));
    moves++;
    sound = "push";
    if (windows === 511) {
      sound = "chime";
      if (!s.stars || moves < s.stars) s.stars = moves;
    }
  }
  if (a === "ticket") {
    ticket = 1;
    sound = "ratchet";
  }
  if (a === "insert") {
    ticket = 2;
    sound = "push";
  }
  if (a === "credit" && (s.apps.includes(11) || ticket === 2)) {
    ticket = 0;
    s.stamps++;
    sound = s.apps.includes(11) ? "coin" : "stamp";
  }
  effect(sound, a === "credit" || a === "ticket" ? 11 : 10);
}
export function nord(s: State, i: number, digital: boolean, b: Button) {
  if (i === 11) {
    const num = String(42 + s.stamps).padStart(3, "0");
    return (
      (ticket === 2
        ? '<div class="ledger inserted">'
        : '<div class="ledger">') +
      say("SNOW FUND", "FONDS DES NEIGES") +
      "<h2>" +
      dollars(s.stamps * 25) +
      "</h2>" +
      say(
        "Branch bonus · 25¢ per deposit",
        "Prime de la caisse · 25 ¢ par dépôt"
      ) +
      "<p>" +
      (s.stamps
        ? "<b>" +
          say("DEC 18", "18 DÉC") +
          "　✓　" +
          (41 + s.stamps) +
          "</b>　+ " +
          dollars(25)
        : say("No entries yet", "Livret vierge")) +
      "</p></div>" +
      (digital
        ? b("credit", say("Claim 25¢", "Réclamer 25 ¢"))
        : ticket === 0
          ? b("ticket", say("Pull ticket", "Prendre un numéro"))
          : '<p class="stub">' +
            say("No. ", "Nº ") +
            num +
            "　→　01</p>" +
            (ticket === 1
              ? b(
                  "insert",
                  say(
                    "Slide passbook under glass",
                    "Glisser le livret sous la vitre"
                  )
                )
              : b("credit", say("Stamp · 18 DEC", "Estampiller · 18 DÉC"))))
    );
  }
  const best = s.stars ? say("Fewest moves · ", "Record · ") + s.stars : "";
  const play = b(
    "demo",
    moves < 0
      ? say("Play ", "Jouer à ") + gameTitle(0)
      : say("Replay", "Rejouer")
  );
  if (moves >= 0)
    return (
      "<h2>" +
      gameTitle(0) +
      "</h2>" +
      say(
        "Light every window. A tap flips it and its neighbours in a +.",
        "Allume toutes les fenêtres. Chaque clic inverse une croix de cinq cases, sauf aux bords."
      ) +
      '<div class="panes">' +
      Array.from({ length: 9 }, (_, n) =>
        b("pane" + n, windows & (1 << n) ? "☀" : "·").replace(
          "<button",
          "<button class=" + (windows & (1 << n) ? "lit" : "dark")
        )
      ).join("") +
      "</div>" +
      (windows === 511
        ? '<div class="cat" aria-hidden="true">◐　◑</div>' +
          say("Everyone’s home!", "Tout le monde est rentré !")
        : "") +
      "<small>" +
      moves +
      (moves === 1 ? say(" move　", " coup　") : say(" moves　", " coups　")) +
      best +
      "</small>" +
      play +
      b("choice" + s.game, say("Shelf", "Rayon"))
    );
  const j = s.game;
  return (
    "<p>" +
    titles
      .map((_, k) => b("choice" + k, (j === k ? "◆ " : "") + gameTitle(k)))
      .join("") +
    "</p>" +
    (back
      ? '<article class="jacket">' +
        [
          say(
            "The grid fails at dusk. One cat knows the wiring.",
            "Panne au crépuscule. Un seul chat connaît le câblage."
          ),
          say(
            "Sound the lake. There’s a bell tower under the ice.",
            "Sonde le lac. Un clocher dort sous la glace."
          ),
          say(
            "Catch a pirate broadcast from the Olympic village in orbit.",
            "Capte une émission pirate du village olympique en orbite."
          ),
        ][j] +
        "<p>★ " +
        [
          say(
            "A paw print in the manual. Try the two opposite corners and the centre.",
            "Une trace de patte dans le manuel. Essaie deux coins opposés et le centre."
          ),
          say(
            "Hidden disc · Polar Night, level 2",
            "Disque caché · Nuit polaire, niveau 2"
          ),
          say(
            "Hidden disc · Polar Night, level 3",
            "Disque caché · Nuit polaire, niveau 3"
          ),
        ][j] +
        "</p></article>"
      : '<img class="jacket" alt="' +
        gameTitle(j) +
        '" src="' +
        jackets[j].image.toDataURL() +
        '">') +
    "<small>" +
    say(
      "“Play after dark.” — Sam’s pick · Polar Night",
      "« À jouer après la tombée du jour. » — Choix de Sam · Nuit polaire"
    ) +
    "　" +
    best +
    "</small>" +
    b("turn", say("Flip", "Retourner")) +
    play
  );
}
