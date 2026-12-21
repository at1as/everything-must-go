import * as T from "three";
import { art } from "./art";
import { shops } from "./data";
import { say } from "./language";
import { names } from "./people";

// One note per print. The other half is always across the aisle.
const notes = [
  ["Vince, two seats to Varadero. I can hold them till the end of your game.",
    "Vince, deux places pour Varadero. Je peux les garder jusqu’à la fin de ta partie."],
  ["Aline, I made it to the airport this time. Hit a snowbank right outside the terminal.",
    "Aline, cette fois, je me suis rendu à l’aéroport. J’ai pris le banc de neige juste devant l’aérogare."],
  ["Marcel, you blinked in all four. Come back after supper. My treat.",
    "Marcel, tu as fermé les yeux sur les quatre. Reviens après souper. C’est moi qui paie."],
  ["Kim, I fixed the timer in your booth. You’ve got five more seconds to get in the picture.",
    "Kim, j’ai réglé la minuterie de ta cabine. Tu as cinq secondes de plus pour être dans la photo."],
  ["Mina, got your tape. I left a little space after the last song for the sound of his bus.",
    "Mina, j’ai ta cassette. J’ai laissé un blanc après la dernière toune pour le bruit de son autobus."],
  ["Nadia, can you tape over the part where Rémi sings? Just the high notes. — M.",
    "Nadia, peux-tu enregistrer par-dessus le bout où Rémi chante\u00a0? Juste les notes aiguës. — M."],
  ["Jules, page 112. The stamp’s still good. I never sent it.",
    "Jules, page 112. Le timbre est encore bon. Je l’ai jamais envoyée."],
  ["Lou, the address is fine. I used to live right above the mall. You could hear the grilles go up through the kitchen floor.",
    "Lou, l’adresse est bonne. J’habitais juste au-dessus des Galeries. Dans la cuisine, on entendait les grilles monter à travers le plancher."],
  ["Luc, I’m saving you the sports page. That’s my grandson in goal. Red pads.",
    "Luc, je te garde le cahier des sports. C’est mon petit-fils dans les buts. Les jambières rouges."],
  ["Paul, look behind the net. That’s us in the last row, sharing a small fry.",
    "Paul, regarde derrière le filet. C’est nous autres dans la dernière rangée, en train de partager une petite frite."],
  ["Diane, the game works at the library. I put your initials on the high score.",
    "Diane, le jeu marche à la bibliothèque. J’ai mis tes initiales à côté du meilleur pointage."],
  ["Sam, I counted the jar twice. You’ve got enough for the game. Even with the tax.",
    "Sam, j’ai compté le pot deux fois. T’as assez pour le jeu. Même avec les taxes."],
  ["Odette, she taped her first show at the market. Listen close. That’s your cash register keeping time.",
    "Odette, elle a enregistré son premier spectacle au marché. Écoute bien. C’est ta caisse qui marque le rythme."],
  ["Sacha, tell your sister she can play here Friday. I’ll move the apples.",
    "Sacha, dis à ta sœur qu’elle peut jouer ici vendredi. Je vais déplacer les pommes."],
  ["Inès, I saved you the seat beside mine. Leave your coat on it till you finish closing up.",
    "Inès, je t’ai gardé la place à côté de moi. Laisse ton manteau dessus le temps de fermer."],
  ["Félix, check the inside pocket. I found our ticket stubs from the night we met.",
    "Félix, fouille dans la poche intérieure. J’ai retrouvé nos billets du soir où on s’est rencontrés."],
];
export const inscription = (i: number) => say(notes[i][0], notes[i][1]);

export const portraits: string[] = [];
const negatives: HTMLCanvasElement[] = [];

// Photograph the actual rigs before the first frame. One contact sheet, one
// readback, no extra renderer or photos in the save. No lettering in the shot.
function contactSheet(renderer: T.WebGLRenderer, cast: T.Group[], first = 0) {
  const w = 384, h = 336;
  const cols = Math.min(4, cast.length), rows = Math.ceil(cast.length / cols);
  const sheet = new T.WebGLRenderTarget(cols * w, rows * h, {
    colorSpace: T.SRGBColorSpace,
    samples: 2,
  });
  const room = new T.Scene();
  const camera = new T.OrthographicCamera(-0.64, 0.64, 0.56, -0.56, 0.1, 7);
  camera.position.set(0, 1.54, 3);
  const key = new T.DirectionalLight("#ffe0ba", 2.35);
  const rim = new T.DirectionalLight("#ffd695", 3.5);
  key.position.set(-3, 4, 4);
  rim.position.set(1, 2, -2);
  room.add(new T.HemisphereLight("#fff7ed", "#ffa597", 1.85), key, rim);
  const curtain = art(w, h, c => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#fff3de");
    g.addColorStop(1, "#314363");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 22; k++) {
      c.fillStyle = k % 2 ? "#18133517" : "#ffeace19";
      c.fillRect(18 * k, 0, 15, h);
    }
    for (let k = 0; k < 55; k++) {
      c.fillStyle = k % 3 ? "#ffefcaaa" : "#ffffe644";
      c.beginPath();
      c.arc((137 * k) % w, (13 * k * k) % h, 2 + k % 11, 0, 2 * Math.PI);
      c.fill();
    }
  });
  const backdrop = new T.Mesh(new T.PlaneGeometry(1.4, 1.3), new T.MeshBasicMaterial({ map: curtain }));
  backdrop.position.set(0, 1.54, -1);
  room.add(backdrop);
  renderer.setRenderTarget(sheet);
  renderer.clear();
  renderer.autoClear = false;
  for (const [i, group] of cast.entries()) {
    backdrop.material.color.set(shops[i + first].color);
    const parent = group.parent;
    room.add(group);
    // Keep the booth crop on the target. Changing the renderer viewport
    // here would also crop the next live frame after a coat retake.
    sheet.viewport.set((i % cols) * w, Math.floor(i / cols) * h, w, h);
    sheet.scissor.copy(sheet.viewport);
    sheet.scissorTest = true;
    renderer.setRenderTarget(sheet);
    renderer.render(room, camera);
    room.remove(group);
    parent?.add(group);
  }
  renderer.autoClear = true;
  renderer.setRenderTarget(null);
  // The framebuffer origin is at the bottom left.
  const pixels = new Uint8Array(cols * rows * w * h * 4);
  renderer.readRenderTargetPixels(sheet, 0, 0, cols * w, rows * h, pixels);
  sheet.dispose();
  backdrop.geometry.dispose();
  backdrop.material.dispose();
  curtain.dispose();
  const image = new ImageData(new Uint8ClampedArray(pixels.buffer), w * cols, h * rows);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return cast.map((_, i): HTMLCanvasElement =>
    art(w, h, c => {
      ctx.putImageData(image, -(i % cols) * w, -Math.floor(i / cols) * h);
      c.translate(0, h);
      c.scale(1, -1);
      c.drawImage(canvas, 0, 0);
      c.fillStyle = "#ffc17514";
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 12000; k++) {
        c.fillStyle = k % 2 ? "#45174715" : "#ffffee14";
        c.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }).image
  );
}

// Inès wears the selected coat in a new postcard. Keep the original
// shutter print and the photos in the choice panel as they were.
export function portrait(renderer: T.WebGLRenderer, i: number, pose: () => T.Group) {
  return i === 15 ? contactSheet(renderer, [pose()], i)[0] : negatives[i];
}
export function photograph(renderer: T.WebGLRenderer, cast: T.Group[]) {
  negatives.push(...contactSheet(renderer, cast));
  return negatives.map((picture, i) => {
    portraits.push(picture.toDataURL("image/jpeg", 0.9));
    return art(480, 556, c => {
      c.shadowBlur = 16;
      c.shadowOffsetY = 12;
      c.shadowColor = "#080312df";
      c.fillStyle = "#ffeed3";
      c.fillRect(26, 42, 428, 478);
      c.shadowColor = "transparent";
      c.drawImage(picture, 48, 64);
      c.fillStyle = "#29233c";
      c.textAlign = "center";
      c.font = "bold italic 47px Georgia";
      c.fillText(names(i), 240, 474, 356);
      c.translate(240, 44);
      c.rotate(i % 2 ? 0.08 : -0.1);
      c.fillStyle = "#f8d79bdc";
      c.fillRect(-98, -26, 196, 52);
      for (let k = 0; k < 12; k++) {
        c.fillStyle = "#fffbd933";
        c.fillRect(-96, 4 * k - 24, 192, 1);
      }
    });
  });
}

// What each person says when theirs is the only light on.
// Short enough for a postcard and for the space below the shop window.
const greetings = [
  ["Window seat? I kept you one.", "Côté hublot\u00a0? Je t’ai gardé une place."],
  ["I saved my last quarter for you.", "J’ai gardé mon dernier vingt-cinq sous pour toi."],
  ["Scoot over. I’m in this one.", "Tasse-toi un peu. Je suis sur celle-là."],
  ["You’ve got five more minutes.", "Il te reste cinq minutes."],
  ["Here. You get the left ear.", "Tiens. Prends l’écouteur de gauche."],
  ["You pick the movie this Friday.", "Ce vendredi, c’est toi qui choisis le film."],
  ["I left your place marked.", "J’ai laissé ton signet à la bonne page."],
  ["I know that address. Upstairs, right?", "Je connais l’adresse. Juste en haut, hein\u00a0?"],
  ["Come see. That’s my grandson in net.", "Viens voir. C’est mon petit-fils dans les buts."],
  ["Two forks, same as always?", "Deux fourchettes, comme d’habitude\u00a0?"],
  ["Your turn. I’ll do the sound effects.", "À toi. Je fais les bruits."],
  ["It’s Friday. I brought my jar.", "C’est vendredi. J’ai apporté mon pot."],
  ["Hear that? That’s my sister.", "T’entends ça\u00a0? C’est ma sœur."],
  ["Take one for the walk home.", "Prends-en une pour le chemin du retour."],
  ["Your seat’s still warm.", "Ta place est encore chaude."],
  ["Feel inside the pocket. A little star.", "Fouille dans la poche. Une petite étoile."],
];
export const greeting = (i: number) => say(greetings[i][0], greetings[i][1]);
