import * as T from "three";
import {
  appName,
  mallName,
  filmText,
  filmTitle,
  shopName,
  trackNames,
  say,
  dollars,
} from "./language";
import { films, tracks, directoryOrder } from "./data";
export function art(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void
) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
type C = CanvasRenderingContext2D;
export function print(
  c: C,
  t: string,
  x: number,
  y: number,
  size: number,
  color: string,
  font = "Arial",
  max = 9999
) {
  c.fillStyle = color;
  c.font = "bold " + size + "px " + font;
  c.textAlign = "center";
  c.fillText(t, x, y, max);
}
function wrap(
  c: C,
  t: string,
  y: number,
  size: number,
  color: string,
  font = "Arial",
  limit = 490
) {
  let row = "";
  for (const word of t.split(" ")) {
    c.font = "bold " + size + "px " + font;
    if (row && c.measureText(row + " " + word).width > limit) {
      print(c, row, 300, y, size, color, font, limit);
      row = "";
      y += size * 1.15;
    }
    row += (row ? " " : "") + word;
  }
  print(c, row, 300, y, size, color, font, limit);
  return y;
}
// Redraw only translated print. Meshes keep their original texture references.
const redraws: (() => void)[] = [];
export function translatedArt(w: number, h: number, draw: (c: C) => void) {
  const texture = art(w, h, draw);
  redraws.push(() => {
    const c = texture.image.getContext("2d");
    c.reset();
    draw(c);
    texture.needsUpdate = true;
  });
  return texture;
}
export function refreshPrint() {
  for (const draw of redraws) draw();
}
// A deferred caption is re-evaluated when the player changes language.
export type Caption = string | (() => string);
export const captionText = (caption: Caption) =>
  typeof caption === "string" ? caption : caption();
export const bilingual = (en: string, fr: string) => () => say(en, fr);

export const label = (
  t: Caption,
  bg: string,
  fg: string,
  ratio = 5,
  font = "Arial"
) => {
  // Small square/single-glyph signs (blade marks, bus number) don't need 1024x1024.
  const w = typeof t === "string" && ratio <= 1.5 ? 256 : 1024;
  const h = Math.round(w / ratio);
  const scale = w / 1024;
  return (typeof t === "string" ? art : translatedArt)(w, h, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    print(c, captionText(t), w / 2, (760 / ratio) * scale, (720 / ratio) * scale, fg, font, 970 * scale);
  });
};
// Keep the wear on paper and sleeves when repainting the type. Sharing the
// three grain layers avoids redrawing 700,000 specks on every language change.
const grainLayers = new Map<string, HTMLCanvasElement>();
function grain(c: C, n: number) {
  const { width, height } = c.canvas;
  const key = [width, height, n].join("/");
  let layer = grainLayers.get(key);
  if (!layer) {
    layer = document.createElement("canvas");
    layer.width = width;
    layer.height = height;
    const g = layer.getContext("2d")!;
    for (let j = 0; j < n; j++) {
      g.fillStyle = Math.random() < 0.5 ? "#ffffff24" : "#130e161c";
      g.fillRect(Math.random() * width, Math.random() * height, 2, 2);
    }
    grainLayers.set(key, layer);
  }
  c.drawImage(layer, 0, 0);
}
export const directoryPitch = 696 / (directoryOrder.length / 2);
export const directory = translatedArt(800, 1000, (c) => {
  c.fillStyle = "#f2e6c7";
  c.fillRect(0, 0, 800, 1000);
  print(c, mallName(), 400, 105, 73, "#722838", "Georgia");
  print(c, say("↑   SUBWAY   ↑", "↑   MÉTRO   ↑"), 400, 179, 34, "#373339");
  for (const [i, s] of directoryOrder.entries()) {
    const x = 205 + 390 * (s.i % 2),
      y = 198 + directoryPitch * Math.floor(i / 2);
    c.fillStyle = "#343338";
    c.fillRect(x - 175, y, 350, directoryPitch - 6);
    print(c, s.mark, x - 139, y + 54, 43, s.color, "Arial", 57);
    print(c, shopName(s.i), x + 29, y + 35, 31, "ivory", "Arial", 267);
    print(c, appName(s.i), x + 29, y + 66, 26, s.color, "Arial", 267);
  }
  print(
    c,
    say("●   YOU ARE HERE", "●   VOUS ÊTES ICI"),
    400,
    945,
    39,
    "#952332"
  );
  grain(c, 34000);
  c.fillStyle = "#ffffff24";
  for (let i = 0; i < 60; i++)
    c.fillRect(
      Math.random() * 800,
      420 + Math.random() * 32,
      Math.random() * 160,
      2
    );
});
export const albums = tracks.map((_, i) =>
  translatedArt(600, 600, (c) => {
    const a = ["#fa7146", "#141f52", "#ffdb69"][i],
      b = ["#302238", "#75dddd", "#2c6648"][i];
    c.fillStyle = a;
    c.fillRect(0, 0, 600, 600);
    c.strokeStyle = b;
    c.lineWidth = 8;
    for (let j = 1; j < 22; j++) {
      c.beginPath();
      c.ellipse(
        300 + Math.sin(j / 5) * 90,
        265,
        j * 12,
        j * (i + 4) * 2,
        i,
        0,
        7
      );
      c.stroke();
    }
    print(c, trackNames()[i], 300, 565, 59, b, "Georgia", 550);
    grain(c, 18000);
  })
);
const coverMarks = films.map(() => [] as number[]);
export const covers = films.map((f, i) =>
  [false, true].map((back) =>
    translatedArt(600, 900, (c) => {
      const title = filmTitle(i);
      // Reuse the same snow, skyline, barcodes and scrapes in both editions.
      let mark = 0;
      const random = () => (coverMarks[i][mark++] ??= Math.random());
      const { a, b } = f,
        g = c.createLinearGradient(0, 0, 100, 830);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      c.fillStyle = g;
      c.fillRect(0, 0, 600, 900);
      function disk(x: number, y: number, r: number, color: string) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
      function rect(x: number, y: number, w: number, h: number, color: string) {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      }
      const cream = "#fff3d4",
        ink = "#141823";
      if (back) {
        rect(18, 20, 564, 862, cream);
        wrap(c, title.toUpperCase(), 95, 49, a);
        print(c, f.meta, 300, 241, 32, ink);
        const text = filmText(i);
        wrap(c, text.copy, 321, 31, ink, "Georgia");
        c.save();
        c.translate(0, 627);
        c.rotate(-0.05);
        rect(37, 0, 520, 130, "#ffdf73");
        wrap(c, text.note, 53, 28, "#24345a", "Georgia");
        c.restore();
        for (let j = 0; j < 78; j++)
          rect(55 + j * 3, 789, random() * 4, 60, ink);
        print(c, "VHS   •   HI-FI", 441, 834, 29, ink);
      } else {
        switch (i) {
          case 0:
            for (let j = 0; j < 45; j++) {
              const x = random() * 600;
              rect(x, 380 + random() * 150, 6, 210, "#23394980");
            }
            rect(0, 612, 600, 288, b);
            rect(171, 393, 258, 260, ink);
            rect(188, 435, 224, 114, "#50626a");
            rect(239, 404, 122, 21, "#f8bd57");
            c.shadowBlur = 34;
            c.shadowColor = "red";
            for (const x of [201, 399]) {
              disk(x, 593, 25, "red");
              disk(x, 592, 13, "#ffb276");
            }
            c.shadowBlur = 0;
            for (let j = 0; j < 1900; j++)
              rect(random() * 600, random() * 900, 3, 6, "#ffffff88");
            break;
          case 1:
            for (let j = 0; j < 9; j++) {
              disk(120, 660, 450 - j * 47, "#71ffea");
              disk(120, 660, 447 - j * 47, a);
            }
            c.translate(300, 530);
            c.rotate(-0.27);
            c.scale(1, 0.24);
            disk(0, 0, 268, ink);
            rect(-43, -449, 98, 270, ink);
            rect(13, -650, 11, 250, ink);
            c.resetTransform();
            break;
          case 2:
          case 6:
            disk(316, 490, 210, cream);
            for (let j = 0; j < 5; j++) {
              c.fillStyle = [b, a, ink, a, ink][j];
              c.beginPath();
              c.moveTo(0, 540 + j * 65);
              c.lineTo(j % 2 ? 100 : 500, 388 + j * 75);
              c.lineTo(600, 560 + j * 60);
              c.lineTo(600, 900);
              c.lineTo(0, 900);
              c.fill();
            }
            if (i === 2) {
              rect(184, 546, 238, 155, "#c54032");
              c.fillStyle = ink;
              c.fill(new Path2D("M145 566L300 420L457 566Z"));
              for (const x of [212, 346]) rect(x, 589, 44, 66, cream);
            } else print(c, "✈", 296, 525, 184, ink);
            break;
          case 3:
            for (let j = 0; j < 3; j++) {
              c.save();
              c.translate(300, 534);
              c.rotate(j * 0.32 - 0.36);
              rect(-193, -197, 386, 438, cream);
              rect(-174, -173, 348, 340, ink);
              disk(0, 0, 142, b);
              disk(18, -27, 48, ink);
              disk(0, 151, 108, ink);
              c.restore();
            }
            break;
          case 4:
            for (let j = 0; j < 50; j++)
              disk(
                random() * 600,
                776 - random() * 410,
                random() * 82,
                "#fafdff88"
              );
            disk(300, 542, 192, cream);
            for (const x of [255, 345]) disk(x, 539, 17, ink);
            print(c, "♪", 415, 458, 122, a);
            break;
          case 5:
            disk(300, 532, 252, ink);
            for (let j = 0; j < 23; j++) {
              disk(300, 532, 240 - j * 6, "#494046");
              disk(300, 532, 238 - j * 6, ink);
            }
            disk(300, 532, 91, b);
            disk(300, 532, 13, ink);
            print(c, "FM", 300, 604, 42, a);
            break;
          case 7:
            disk(293, 482, 167, cream);
            for (let j = 0; j < 15; j++)
              disk(
                227 + random() * 140,
                381 + random() * 187,
                random() * 31,
                "#dbbfa4"
              );
            disk(265, 474, 23, ink);
            disk(343, 474, 23, ink);
            rect(0, 625, 600, 275, b);
            disk(300, 604, 215, ink);
            rect(0, 382, 600, 225, "transparent");
            rect(60, 600, 480, 26, cream);
            break;
        }
        wrap(
          c,
          i % 2 ? title.toUpperCase() : title,
          110,
          [81, 76, 78, 66, 90, 68, 85, 71][i],
          cream,
          i % 2 ? "Arial" : "Georgia",
          560
        );
        rect(0, 811, 600, 89, ink);
        print(
          c,
          say(
            "N O R T H   F I L M     /     VHS",
            "C I N É   N O R D     /     VHS"
          ),
          299,
          868,
          29,
          cream
        );
        rect(402, 745, 163, 74, "white");
        c.translate(389, 750);
        c.rotate(-0.1);
        rect(0, 0, 174, 73, "#ffdf37");
        print(c, dollars(349), 87, 53, 47, ink);
      }
      c.resetTransform();
      grain(c, 43000);
      for (let j = 0; j < 230; j++)
        rect(
          random() * 600,
          random() < 0.5 ? random() * 13 : 900 - random() * 17,
          8,
          3,
          "#fff7"
        );
      c.strokeStyle = "#fff9";
      c.lineWidth = 3;
      c.stroke(new Path2D("M600 70L562 46L578 38L544 0"));
    })
  )
);
