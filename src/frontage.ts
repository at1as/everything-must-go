import { art, translatedArt, print } from "./art";
import { shops } from "./data";
import { say, mallName, shopName, filmTitle, appName } from "./language";

type Brush = CanvasRenderingContext2D;
function gradient(c: Brush, stops: string[], vertical = true) {
  const g = c.createLinearGradient(
    0,
    0,
    vertical ? 0 : c.canvas.width,
    vertical ? c.canvas.height : 0
  );
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
  c.fillStyle = g;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
}
function light(c: Brush, x: number, y: number, r: number, col: string) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

// Enamel lightboxes. The type and its shadow are painted together so the
// translated name always has the same margins, even for Électronique du Pin.
export function fascia(i: number) {
  const { mark, color } = shops[i];
  const grounds = [
    "#075863",
    "#53144b",
    "#a4232c",
    "#13335a",
    "#0c594b",
    "#c12e20",
    "#41285d",
    "#144685",
    "#164634",
    "#a32133",
    "#33286f",
    "#07483e",
    "#2c317a",
    "#095340",
    "#890d28",
    "#632049",
  ];
  let detached = false,
    offset = 0;
  const paint = (c: Brush, whole = false) => {
    c.reset();
    const base = grounds[i],
      type = [2, 5, 9, 14].includes(i) ? "#fff3bf" : color;
    gradient(c, [base, base, "#171324"]);
    gradient(c, ["#14081863", "#ffbb5b14", "#fff6da0a", "#14081863"], false);
    if (i === 12) {
      for (const [j, stripe] of ["#ff5171", "#ffc63a", "#3adcd1"].entries()) {
        c.fillStyle = stripe;
        c.fillRect(4, 10 + j * 5, 1016, 4);
      }
    }
    if (i === 10) {
      for (let y = 0; y < 13; y++)
        for (let x = 0; x < 86; x++) {
          c.fillStyle = (x * 7 + y * 11) % 29 ? "#0a084642" : "#55dfff44";
          c.fillRect(x * 12, y * 12, 10, 10);
        }
    }
    const marquee = i === 5 || i === 9 || i === 14;
    for (const y of [9, 147]) {
      c.fillStyle = type;
      c.fillRect(10, y - 1, 1004, 2);
      if (marquee) {
        c.shadowColor = "#ffaf35";
        c.shadowBlur = 13;
        for (let x = 16; x < 1024; x += 32) {
          light(c, x, y, 6, "#ff9721");
          light(c, x, y, 3.9, "#ffffcb");
        }
        c.shadowBlur = 0;
      } else if (i === 11 || i === 6 || i === 0) {
        c.fillRect(21, y === 9 ? 15 : 139, 982, 1);
      }
    }
    if (marquee || i === 11 || i === 4) {
      for (let k = -2; k <= 2; k++) {
        c.fillStyle = k === 0 ? type : color;
        const w = 44 - Math.abs(k) * 10;
        for (const x of [13, 1011 - w]) c.fillRect(x, 75 + k * 11, w, 5);
      }
    }
    const serif = [0, 4, 6, 8, 9, 11, 13, 14, 15].includes(i);
    const font = i === 10 ? "monospace" : serif ? "Georgia" : "Arial";
    const text = mark + "  " + shopName(i);
    c.textAlign = "center";
    c.font =
      (marquee || i === 4 || i === 0 ? "italic " : "") +
      "900 " +
      (serif ? 100 : 111) +
      "px " +
      font;
    c.lineJoin = "round";
    c.lineWidth = 6;
    const max = marquee || i === 4 || i === 11 ? 858 : 946;
    const width = c.measureText(text).width;
    const scale = Math.min(1, max / width);
    offset = (-0.5 * (width - c.measureText(mark).width) * scale) / 1024;
    // Leave the exact space the mark came from, without re-centring the name.
    if (detached && !whole) {
      c.beginPath();
      c.rect(
        512 + scale * (c.measureText(mark + " ").width - width / 2),
        0,
        1024,
        156
      );
      c.clip();
    }
    const y = serif ? 111 : i === 12 ? 123 : 116;
    c.strokeStyle = "#180e23b0";
    c.strokeText(text, 514, y + 5, max);
    c.fillStyle = "#150f21";
    c.fillText(text, 514, y + 6, max);
    c.shadowColor = type + "ae";
    c.shadowBlur = 13;
    c.fillStyle = type;
    c.fillText(text, 512, y, max);
  };
  const texture = translatedArt(1024, 156, paint);
  return {
    texture,
    // Fold a complete lightbox even if its in-world mark already detached.
    copy: (c: Brush) => paint(c, true),
    get offset() {
      return offset;
    },
    detach(moving: boolean) {
      if (moving === detached) return;
      detached = moving;
      paint(texture.image.getContext("2d"));
      texture.needsUpdate = true;
    },
  };
}

// A handful of plane textures for the whole concourse.
export const shutter = art(1024, 480, (c) => {
  gradient(
    c,
    [
      "#303240",
      "#818194",
      "#545666",
      "#3b4051",
      "#66677b",
      "#86818a",
      "#3b3c52",
      "#686977",
      "#494a5c",
      "#292939",
    ],
    false
  );
  for (let j = 0; j < 24; j++) {
    const y = j * 20;
    const fold = c.createLinearGradient(0, y, 0, y + 20);
    for (const [k, v] of [
      "#100b1ec9",
      "#ffffff44",
      "#b8d3ff22",
      "#51466212",
      "#12152836",
    ].entries())
      fold.addColorStop([0, 0.13, 0.21, 0.7, 1][k], v);
    c.fillStyle = fold;
    c.fillRect(0, y, 1024, 20);
    for (const x of [13, 1011]) light(c, x, y + 11, 2, "#171722");
  }
  gradient(c, [
    "#100f21aa",
    "#1b19323d",
    "#27162811",
    "#16183028",
    "#12162e8f",
  ]);
  for (let j = 0; j < 1500; j++) {
    c.fillStyle = j % 3 ? "#120e1910" : "#fff7d526";
    c.fillRect(
      Math.random() * 1024,
      Math.random() * 480,
      Math.random() * 95,
      0.6
    );
  }
});
// One enamel plate per shutter. The icon and label come from the same shop
// as the destination phone slot, including when the player changes language.
export function closedNotice(i: number) {
  return translatedArt(640, 240, (c) => {
    const { mark, color } = shops[i];
    const panel = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
      paint: string
    ) => {
      c.fillStyle = paint;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };
    const ink = "#181c2a";
    panel(0, 0, 640, 240, 17, "#0a0c19a8");
    panel(3, 2, 634, 229, 14, "#f5e8ca");
    panel(9, 8, 622, 217, 10, ink);
    panel(14, 13, 612, 76, 6, "#a32d2b");
    print(c, say("CLOSED", "FERMÉ"), 320, 73, 61, "#fff1d6");
    for (const x of [38, 602]) {
      light(c, x, 51, 9, "#6f2824");
      light(c, x, 49, 7, "#d4bda4");
      c.fillStyle = "#725755";
      c.fillRect(x - 6, 48, 12, 3);
    }
    panel(37, 107, 99, 99, 22, color);
    print(c, mark, 86, 181, 66, ink, "Arial", 82);
    print(c, say("REPLACED BY", "REMPLACÉ PAR"), 374, 135, 33, "#d5ccbb");
    print(c, appName(i), 374, 200, 66, "#fff5de", "Arial", 443);
  });
}

export const streaks = art(256, 384, (c) => {
  gradient(c, ["#ffdab244", "#ffd8c000", "#a9dfff08", "#daeaff12"]);
  c.transform(1, 0, -0.38, 1, 0, 0);
  c.fillStyle = "#fff4cd16";
  c.fillRect(137, 0, 26, 384);
  c.fillRect(168, 0, 7, 384);
  c.fillStyle = "#a0ceff0d";
  c.fillRect(270, 0, 48, 384);
  for (let j = 0; j < 240; j++) {
    light(
      c,
      Math.random() * 370,
      Math.random() * 384,
      Math.random() * 1.1,
      "#ffffee3a"
    );
  }
});
function flake(c: Brush, x: number, y: number, r: number, color: string) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.lineWidth = 0.063;
  c.strokeStyle = color;
  c.beginPath();
  for (let j = 0; j < 6; j++) {
    c.rotate(Math.PI / 3);
    c.moveTo(0, 0);
    c.lineTo(0, -1);
    c.moveTo(-0.22, -0.85);
    c.lineTo(0, -0.61);
    c.lineTo(0.22, -0.85);
    c.moveTo(-0.2, -0.49);
    c.lineTo(0, -0.29);
    c.lineTo(0.2, -0.49);
  }
  c.stroke();
  c.restore();
}
export const festoon = art(1536, 420, (c) => {
  // Two scallops of fir, red baubles and a string of tiny bulbs.
  const height = (x: number) =>
    48 + 128 * Math.abs(Math.sin((Math.PI * x) / 768));
  for (let j = 0; j < 5300; j++) {
    const x = Math.random() * 1536,
      y = height(x);
    c.strokeStyle = ["#081c28", "#093429", "#164432", "#395644"][j % 4];
    c.lineWidth = 2 + Math.random() * 5;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.random() * 74 - 37, y + Math.random() * 88 - 43);
    c.stroke();
  }
  for (let x = 32; x < 1536; x += 92) {
    const y = height(x) + 13;
    light(c, x, y, 16, "#641629");
    light(c, x - 3, y - 3, 13, "#c43028");
    light(c, x - 8, y - 8, 4, "#ffbd79");
  }
  c.shadowColor = "#ff9516";
  c.shadowBlur = 18;
  for (let x = 9; x < 1536; x += 21) {
    const y = height(x) + 19 * Math.sin(x / 38);
    light(c, x, y, 8, "#ffa31a9c");
    light(c, x, y, 4, "#ffffc4");
  }
  for (const x of [246, 515, 768, 1021, 1290]) {
    const y = height(x);
    c.fillStyle = "#ffefad";
    c.fillRect(x - 1.4, y, 2.8, 109);
    flake(c, x, y + 140, x === 768 ? 105 : 52, "#fff5bd");
  }
});
export const dusk = art(512, 512, (c) => {
  gradient(c, ["#2c507c", "#19325e", "#0f2246", "#335476", "#14264a"], false);
  for (let j = 0; j < 2400; j++) {
    const x = Math.random() * 512;
    light(
      c,
      x,
      Math.random() * 512,
      Math.random() ** 4 * 3,
      x < 57 || x > 460 ? "#ccedff65" : "#bedbff38"
    );
  }
});
export const logotype = translatedArt(1536, 192, (c) => {
  gradient(c, ["#1d323c", "#163232", "#0a1d2a"]);
  c.fillStyle = "#ffc874";
  for (const y of [5, 13, 178, 186]) c.fillRect(0, y, 1536, 2);
  c.shadowColor = "#ff9f28";
  c.shadowBlur = 15;
  c.font = "italic bold 145px Georgia";
  c.textAlign = "center";
  c.fillStyle = "#fff3bc";
  c.fillText(mallName(), 768, 141, 1180);
  for (const x of [88, 1448]) {
    c.lineWidth = 7;
    c.strokeStyle = "#ffe298";
    c.beginPath();
    for (const y of [40, 70, 100]) {
      c.moveTo(x - 45, y + 36);
      c.lineTo(x, y);
      c.lineTo(x + 45, y + 36);
    }
    c.moveTo(x, 48);
    c.lineTo(x, 151);
    c.stroke();
  }
});
export const snowPaint = art(512, 216, (c) => {
  const paint = "#f9f9dfff";
  for (const x of [45, 79, 136, 410, 440, 475]) {
    const h = 48 + ((x * 49) % 105);
    c.fillStyle = paint;
    c.fillRect(x - 3, 200 - h, 6, h);
    for (let j = 0; j < 4; j++) {
      const y = 189 - h + j * h * 0.18;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - h * (0.12 + j * 0.032), y + h * 0.37);
      c.lineTo(x + h * (0.12 + j * 0.032), y + h * 0.37);
      c.fill();
    }
  }
  for (let x = 0; x < 512; x++) {
    c.fillStyle = paint;
    c.fillRect(
      x,
      186 + 12 * Math.sin(x * 0.017) + Math.sin(x * 0.09) * 2,
      1,
      60
    );
  }
  for (let j = 0; j < 130; j++)
    light(
      c,
      Math.random() * 512,
      Math.random() * 216,
      Math.random() * 3,
      "#ffffedda"
    );
  for (const x of [119, 371, 475]) flake(c, x, 38, 21, paint);
});
export const preview = translatedArt(384, 268, (c) => {
  gradient(c, ["#092255", "#5176ad", "#ee9777", "#23385f"]);
  for (let j = 0; j < 16; j++) {
    const y = 82 + Math.sin(j * 8) * 50;
    c.fillStyle = "#213053";
    c.fillRect(24 * j, y, 24, 180);
    for (let k = 0; k < 4; k++)
      light(c, 24 * j + 10, y + 7 + k * 14, 3, "#ffcf81");
  }
  c.fillStyle = "#bed8ff";
  c.fillRect(0, 172, 384, 96);
  c.fillStyle = "#476087";
  c.fillRect(0, 182, 384, 75);
  c.fillStyle = "#182443";
  c.fillRect(45, 112, 271, 91);
  c.fillStyle = "#e0dcbf";
  c.fillRect(46, 119, 269, 73);
  c.fillStyle = "#1b3a6b";
  c.fillRect(46, 165, 269, 12);
  for (let j = 0; j < 8; j++) c.fillRect(52 + j * 33, 126, 28, 32);
  for (const x of [112, 268]) light(c, x, 194, 16, "#15243b");
  light(c, 313, 183, 8, "#ffefb6");
  for (let k = 0; k < 180; k++)
    light(c, (k * 37) % 384, (k * 113) % 268, 2, "#ffffffbc");
  print(c, say("▶ PLAY", "▶ LECTURE"), 104, 41, 28, "white", "monospace");
  print(c, filmTitle(0), 192, 248, 32, "white", "Georgia", 366);
  for (let y = 0; y < 268; y += 4) {
    c.fillStyle = "#0a143c56";
    c.fillRect(0, y, 384, 1);
  }
});

// A screen-printed winter scene in the vestibule. One apartment is still lit.
export const winter = translatedArt(400, 570, (c) => {
  const cream = "#ffe8bb",
    ink = "#151f41",
    snow = "#c4deea";
  gradient(c, ["#12254c", "#35578a", "#dd685c", "#f0a363"]);
  light(c, 301, 188, 63, cream);
  for (let i = 0; i < 18; i++) {
    c.fillStyle = "#343258";
    c.fillRect(i * 23, 287 - Math.sin(i * 17) * 31, 25, 98);
  }
  c.fillStyle = ink;
  c.fillRect(0, 216, 218, 313);
  c.fillRect(209, 330, 191, 197);
  c.fillRect(64, 184, 37, 57);
  c.fillStyle = cream;
  c.fillRect(9, 213, 210, 8);
  c.fillRect(59, 181, 47, 6);
  for (let row = 0; row < 2; row++)
    for (let j = 0; j < 3; j++) {
      const x = 18 + 65 * j,
        y = 241 + 78 * row;
      c.fillStyle = row === 1 && j === 2 ? "#ffbd4e" : "#375581";
      c.fillRect(x, y, 41, 54);
      c.fillStyle = ink;
      c.fillRect(x + 19, y, 4, 54);
      c.fillRect(x, y + 16, 41, 4);
      c.fillStyle = snow;
      c.fillRect(x - 1, y + 51, 43, 5);
    }
  c.fillStyle = cream;
  c.fillRect(0, 402, 400, 75);
  c.fillStyle = ink;
  for (let j = 0; j < 7; j++) c.fillRect(j * 60, 401, 8, 82);
  for (let j = 0; j < 20; j++) {
    c.fillStyle = j % 2 ? "#be3737" : "#fff1cf";
    c.fillRect(j * 21, 386, 21, 38);
  }
  c.fillStyle = snow;
  c.fillRect(0, 382, 400, 7);
  c.beginPath();
  c.moveTo(0, 505);
  c.quadraticCurveTo(163, 470, 305, 488);
  c.lineTo(400, 476);
  c.lineTo(400, 570);
  c.lineTo(0, 570);
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(0, 191);
  c.quadraticCurveTo(194, 347, 400, 301);
  c.stroke();
  c.fillStyle = ink;
  c.fillRect(326, 268, 11, 268);
  c.fillRect(304, 261, 54, 13);
  for (let i = 0; i < 256; i++)
    light(c, (i * 113) % 400, 145 + ((i * 77) % 367), (i % 3) + 1, "#fffdf5cb");
  print(c, "Montréal", 200, 79, 65, cream, "Georgia", 357);
  print(c, say("WINTER   •   1998", "HIVER   •   1998"), 200, 122, 27, cream);
  c.strokeStyle = cream;
  c.lineWidth = 15;
  c.strokeRect(0, 0, 400, 570);
});

// Evergreen cuttings, glass bulbs and a few strands of tinsel along the
// lintel. The middle hangs lower over the doorway than over the window type.
export const lights = art(1536, 156, c => {
  const height = (x: number) => 8 + 39 * Math.sin(Math.PI * x / 1536) ** 12
    + 10 * Math.sin(3 * Math.PI * x / 1536) ** 2;
  for (let k = 0; k < 2100; k++) {
    const x = Math.random() * 1536, y = height(x);
    c.strokeStyle = ["#071421", "#082722", "#1a4939", "#266048", "#8f995d"][k % 5];
    c.lineWidth = 1 + Math.random() * 4;
    c.beginPath();
    c.moveTo(x, y - 14);
    c.lineTo(x + Math.cos(x / 29) * 29 + 15 * Math.random(), y + Math.random() * 28);
    c.stroke();
  }
  for (let j = 0; j < 31; j++) {
    const x = 25 + j * 49.5, y = height(x) + 24;
    const tint = ["#ffb333", "#ff4832", "#ffe68d", "#44fbc8", "#ff8833", "#ffc443"][j % 6];
    c.save();
    c.translate(x, y);
    c.rotate(0.43 * Math.sin(x));
    c.fillStyle = "#202428";
    c.fillRect(-6, -14, 12, 16);
    c.shadowBlur = 25;
    c.shadowColor = tint;
    light(c, 0, 9, 14, tint + "77");
    c.scale(0.78, 1.3);
    light(c, 0, 7, 10, tint);
    light(c, -1, 7, 6, "#fffbd4");
    c.restore();
  }
});

// A circle of light through a punched-paper shade on the polished floor.
export const lace = art(512, 512, c => {
  const g = c.createRadialGradient(256, 256, 0, 256, 256, 255);
  g.addColorStop(0, "#fff2bb6b");
  g.addColorStop(0.6, "#ffecc54c");
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  flake(c, 256, 256, 158, "#fff6d5b8");
  for (let j = 0; j < 24; j++) {
    const a = Math.PI * j / 12;
    light(c, 256 + 177 * Math.sin(a), 256 + 177 * Math.cos(a), j % 2 ? 3 : 8, "#ffeabea3");
  }
});

// A gold string around the one window still lit. The two ends meet over
// the door. The moving glints are in the shop's plane, even in the tiles.
export const lastWindow = art(1536, 1024, c => {
  c.strokeStyle = "#a06736";
  c.lineWidth = 3;
  c.strokeRect(112, 96, 1312, 860);
  for (const x of [112,1424]) {
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k <= (j ? 18 : 14); k++) {
        const u = x + (j ? 0 : (x === 112 ? 1 : -1) * k * 47);
        const y = 96 + (j ? k * 47 : 0);
        c.shadowColor = "#ff9720";
        c.shadowBlur = 27;
        light(c, u, y, 18, "#fc821890");
        light(c, u, y, 9, "#ffbc47");
        light(c, u, y, 6, "#fffac6");
        if (k % 4 === 1) {
          c.fillStyle = "#fff9b99e";
          c.fillRect(u - 1, y - 25, 2, 50);
          c.fillRect(u - 21, y - 1, 42, 2);
        }
      }
    }
  }
});
