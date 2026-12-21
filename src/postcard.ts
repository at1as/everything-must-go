import { SRGBColorSpace, WebGLRenderTarget } from "three";
import { shops, type State } from "./data";
import { say, mallName, shopName, language } from "./language";
import { greeting, portrait } from "./portraits";
import { names } from "./people";
import { animate, cam, draw, places, renderer } from "./world";

// Print three matched exposures at a fixed resolution, even on a small
// phone. None of these views is ever rendered into the player's window.
function exposures(s: State, clock: number, reduced: boolean) {
  const i = s.returned, shop = shops[i];
  const camera = cam.clone(false);
  const gates = places.map(p => p.progress);
  const target = new WebGLRenderTarget(1, 1, {colorSpace: SRGBColorSpace, samples: 2});
  function expose(frame: "full" | "empty" | "return") {
    const close = frame === "return";
    const w = 1000, h = close ? 590 : 580;
    target.setSize(w, h);
    places.forEach((p, j) => {
      p.progress = Number(frame !== "full" && !(close && i === j));
    });
    cam.aspect = w / h;
    cam.fov = close ? 49 : 63;
    cam.position.set(close ? -1.12 * shop.side : 0, close ? 1.78 : 1.58, close ? shop.z : 10.48);
    cam.rotation.set(close ? 0.026 : -0.025, close ? -shop.side * Math.PI / 2 : 0, 0, "YXZ");
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    animate(clock, true, s.wound, reduced, s.stamps, 0,
      close ? shop.z : Infinity, -1, close ? i : -1, true);
    draw(target);
    const pixels = new Uint8Array(4 * w * h);
    renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels);
    const image = document.createElement("canvas");
    image.width = w;
    image.height = h;
    const ctx = image.getContext("2d")!;
    const data = ctx.createImageData(w,h);
    for (let y = 0; y < h; y++)
      data.data.set(pixels.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4);
    ctx.putImageData(data, 0, 0);
    return image;
  }
  try {
    return [expose("full"), expose("empty"), expose("return")];
  } finally {
    target.dispose();
    renderer.setRenderTarget(null);
    cam.copy(camera, false);
    places.forEach((p, j) => { p.progress = gates[j]; });
  }
}

export function savePostcard(s: State, clock: number, reduced: boolean) {
  const i = s.returned;
  const [full, empty, shop] = exposures(s, clock, reduced);
  const card = document.createElement("canvas");
  card.width = 1080;
  card.height = 1350;
  const c = card.getContext("2d")!;
  const ink = "#112e37", red = "#a02923", gold = "#fbbd64", paper = "#fff0d0";
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function text(line: string, x: number, y: number, width: number, font: string, color: string, align: CanvasTextAlign = "left") {
    c.fillStyle = color;
    c.textAlign = align;
    c.font = font;
    c.fillText(line, x, y, width);
  }
  // A souvenir from the photo counter. Double brass rules and the same
  // little pine trees as the suspended sign over the entrance.
  rect(0,0,1080,1350, paper);
  for (const y of [23,29,1225,1231]) rect(36,y,1008,2,red);
  text(document.title, 40, 90, 530, "italic bold 56px Georgia", red);
  text(mallName().toUpperCase(), 1040, 66, 430, "bold 30px Arial", ink, "right");
  text("MONTRÉAL  /  QC", 1040, 94, 390, "bold 23px monospace", red, "right");
  rect(32,116,1016,350,ink);
  for (const [j, photo] of [full, empty].entries()) {
    const x = 40 + j * 504;
    c.drawImage(photo, x,124,496,288);
    text(j ? say("16 APPS", "16 APPLIS") : say("16 SHOPS", "16 BOUTIQUES"),
      x+248, 451, 410, "bold 33px monospace", j ? "#c4dae7" : gold, "center");
  }
  c.drawImage(shop,40,476);
  rect(40,1026,1000,186,paper);
  c.save();
  c.translate(187,1059);
  c.rotate(-0.092);
  c.shadowColor = "#1c0b0c77";
  c.shadowBlur = 16;
  c.shadowOffsetY = 5;
  rect(-135,-139,270,279,"#fff9e9");
  c.shadowColor = "transparent";
  c.drawImage(portrait(renderer, i, places[i].people.pose), -122,-126,244,214);
  text(names(i),0,126,236,"bold italic 33px Georgia",ink,"center");
  c.rotate(0.13);
  rect(-66,-151,132,35,"#ffe4a6cf");
  c.restore();

  text(say("I BROUGHT BACK", "J’AI FAIT REVENIR"), 359, 1068, 655, "bold 30px monospace", red);
  text(shopName(i), 357, 1130, 670, "bold italic 61px Georgia", ink);
  text(say("“", "«\u00a0") + greeting(i) + say("”", "\u00a0»"), 359, 1184, 675, "italic 36px Georgia", ink);
  // Print the public game address only on hosted builds. Never copy the
  // player's current URL, local file path or query string into a shared PNG.
  const linkUrl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const canonical = linkUrl ? new URL(linkUrl) : null;
  const address = location.protocol !== "file:" && canonical?.protocol === "https:"
    ? canonical.host + canonical.pathname.replace(/\/$/, "") : "";
  rect(0,1250,1080,100,ink);
  text(say("Which one would you bring back?", "Quelle boutique ferais-tu revenir\u00a0?"),
    540, address ? 1297 : 1318, 902, address ? "bold italic 46px Georgia" : "bold italic 52px Georgia", paper, "center");
  if (address) text(address, 540, 1334, 900, "bold 26px monospace", gold, "center");
  for (const x of [49, 1031]) {
    c.beginPath();
    for (const y of [1275,1288,1301]) {
      c.moveTo(x-17,y+14);
      c.lineTo(x,y);
      c.lineTo(x+17,y+14);
    }
    c.moveTo(x,1275); c.lineTo(x,1323);
    c.lineWidth = 3;
    c.strokeStyle = gold;
    c.stroke();
  }
  for (let k = 0; k < 45000; k++)
    rect(Math.random()*1080,Math.random()*1350,1.25,1.25,k%2 ? "#4517470f" : "#fffeeb13");
  const link = document.createElement("a");
  link.download = document.title + " - " + shopName(i) + " - " + language + ".png";
  link.href = card.toDataURL("image/png");
  link.click();
}
