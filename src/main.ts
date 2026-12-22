import { canSave, load, store } from "./storage";
import { filmTick, stopFilm } from "./night";
import { coats } from "./snow";
import { portraits, inscription } from "./portraits";
import { stereos, produce } from "./market";
import { names, observation, recommendation } from "./people";
import { resetNord } from "./nord";
import {
  activity,
  appName,
  mallName,
  chooseLanguage,
  dollars,
  filmText,
  filmTitle,
  shopName,
  trackNames,
  language,
  say,
  type Language,
} from "./language";
import { balance, changeHall, openHall, farEnd, uninstall, walkSave } from "./data";
import { advanceWave, folding, startWave, stopWave, waveZoom } from "./wave";
import { savePostcard } from "./postcard";
import { browse, browseAction, removeButton } from "./neighbours";
import {
  outside,
  reframe,
  place,
  initWalk,
  go,
  drawWalk,
  slots,
  undoLabel,
  openLabel,
  nextShop,
  destination,
  advance,
  insideShop,
  transfer,
  walking,
  navigating, guidedRow,
  freeLook,
  listenWalk,
} from "./walk";
import "./walk.css";
import {
  openTool,
  refreshTool,
  resetTools,
  removeTool,
  toolFrame,
  toolAction,
  keepsakes,
} from "./counter";
import {
  directoryOrder,
  shops,
  films,
  restore,
  fresh,
  done,
  install,
} from "./data";
import {
  cam,
  renderer,
  draw,
  aim,
  notice,
  storefront, facadeAt, regularAt, directoryAt,
  held,
  frameTape,
  select,
  animate,
  places,
  free,
} from "./world";
import { albums, directory, refreshPrint } from "./art";
import { sound, start, effect, welcome, restart, stopDemo } from "./audio";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!,
  ui = $("aside"),
  canvas = renderer.domElement,
  tip = $("footer"),
  intro = $("#intro");
let story = load("pinMode") === "story",
  s = story ? restore(load("pin1")) : restore(load("pinWalk"), true),
  opt = {
    mute: false,
    captions: false,
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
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
  store(story ? "pin1" : "pinWalk", JSON.stringify(s));
  store("pinMode", story ? "story" : "walk");
  store("pinSettings", JSON.stringify(opt));
}
let mode = "",
  yaw = 0,
  pitch = 0,
  item = 0,
  rotation = 0,
  angle = 0,
  track = 0,
  app = 4,
  printShop = 5,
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
let currentCaption: (() => string) | undefined;
function caption(t: () => string) {
  if (opt.captions) {
    currentCaption = t;
    $("#cc").textContent = t();
    captionTime = 3;
  }
}
let unfold = false;
let firstFrame = true;
let dirty = true;
let lastLight = -1,
  waveStart = 0,
  cutaway = -1,
  afterGate = "";
function question() {
  const hold = lastLight < 0 ? 0 : opt.reduced ? 1 : 1.55;
  lastLight = -1;
  route(-1, false, () => show("last"), hold);
}
function reset() {
  firstFrame = true;
  dirty = true;
  stopWave();
  lastLight = -1;
  captionTime = 0;
  cutaway = -1;
  afterGate = "";
  resetNord();
  resetTools();
  stopFilm();
  places[15].people.wear(s.coat);
  initWalk(s);
  unfold = true;
  closing.clear();
  places.forEach((p, i) => {
    p.progress = s.apps.includes(i) ? 1 : 0;
    p.people.greet(-Infinity);
  });
  if (!story) {
    syncPose();
    show(s.apps.length === shops.length ? "last" : "");
    return;
  }
  pos.set(0, 1.58, 10.48);
  yaw = 0;
  pitch = -0.045;
  hint = 10;
  show(s.adult ? "message" : s.rental >= 0 ? "" : "note");
}
function size() {
  dirty = true;
  document.body.classList.toggle("still", opt.reduced);
  // On a dense phone setPixelRatio can temporarily enlarge the unstyled
  // canvas to 420px. Size it from the layout viewport, never that overflow.
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  cam.aspect = width / height;
  if (!story) {
    reframe();
    syncPose();
  }
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(opt.low ? 0.72 : Math.min(devicePixelRatio, 1.4));
  renderer.setSize(width, height);
  if (mode === "inspect") fitTape();
}
function fitTape() {
  const { clientWidth: width, clientHeight: height } = canvas;
  const top = width < height ? $("#language").getBoundingClientRect().bottom : 0;
  frameTape(width, height, top, ui.getBoundingClientRect().top);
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
  "<pre>    ▶ " +
  shopName(5).toUpperCase() +
  "\n    Montréal, QC\n" +
  say("DEC 18", "18 DÉC") +
  " 1998       18:42\n------------------------\n" +
  (s.rental >= 0 ? filmTitle(s.rental) : "") +
  "\n\n" +
  say("RENTAL W/TAX", "LOCATION TTC").padEnd(16) +
  dollars(349).padStart(8) +
  "\n" +
  say("CASH", "COMPTANT").padEnd(16) +
  dollars(s.paidFrom).padStart(8) +
  "\n" +
  say("CHANGE", "RENDU").padEnd(16) +
  dollars(s.paidFrom - 349).padStart(8) +
  "\n\n" +
  say("DUE BACK    DEC 20 1998", "RETOUR      20 DÉC 1998") +
  "\n ||| || ||||| | ||| ||\n       " +
  say("THANK YOU!", "MERCI !") +
  "</pre>";
const clear = () => Math.abs(pos.x) < 2.55 && pos.z < 11.7 && pos.z >= farEnd;
const home = (removing = false) => slots(s, false, removing, story,
  story || removing ? -1 : destination(yaw));
const player = () =>
  s.song >= 0
    ? btn("play", (s.playing ? "Ⅱ  " : "▶  ") + trackNames()[s.song])
    : "";
function updateLanguage(next?: Language) {
  if (next && next === language) return;
  if (next) chooseLanguage(next);
  document.documentElement.lang = say("en-CA", "fr-CA");
  document.title = $(".brand").textContent = say(
    "Everything Must Go",
    "Tout doit disparaître"
  );
  $("#info").title = say("About this game", "À propos du jeu");
  $("#info").setAttribute("aria-label", $("#info").title);
  $("#language").setAttribute("aria-label", say("Language", "Langue"));
  for (const button of document.querySelectorAll<HTMLElement>(
    "[data-language]"
  ))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.language === language)
    );
  $("#wide").textContent = say("View mall", "Voir les Galeries");
  $("#top [data-id=pause]").setAttribute(
    "aria-label",
    say("Pause and settings", "Pause et réglages")
  );
  if (!next) return;
  dirty = true;
  refreshPrint();
  if (currentCaption && captionTime > 0)
    $("#cc").textContent = currentCaption();
  const previousFocus = (document.activeElement as HTMLElement)?.dataset.id;
  const scroll = ui.scrollTop;
  const shortcuts = ui.querySelector("details")?.open;
  if (mode === "tool") refreshTool(s);
  else if (mode) show(mode);
  if (shortcuts) ui.querySelector("details")?.setAttribute("open", "");
  ui.scrollTop = scroll;
  if (previousFocus) ui.querySelector<HTMLButtonElement>('[data-id="' + previousFocus + '"]')?.focus({preventScroll:true});
  // Keep the walk controls in sync with the title even between WebGL frames.
  if (!story) drawPrompts(0, false);
}
$("#language").onclick = (e) => {
  const button = (e.target as HTMLElement).closest("button");
  if (button) {
    updateLanguage(button.dataset.language as Language);
    button.blur();
  }
};

function show(m: string) {
  if (m === "app" && app >= 6) m = "neighbour";
  if (m === "app" && app < 4) m = "tool";
  if (m === "tool") hint = 0;
  if (m !== "note") unfold = false;
  if (mode === "station" && m !== "station") {
    restart();
    save();
  }
  if (mode !== "neighbour" && m === "neighbour") resetNord();
  if (mode === "neighbour" && m !== "neighbour") {
    stopDemo();
    stopFilm();
    if (app === 14) save();
  }
  mode = m;
  dirty = true;
  $("#top").classList.toggle("dialog", !!mode);
  $("#wide").hidden = story || !!mode;
  $("#info").hidden = !!mode || story;
  ui.setAttribute("aria-label", m === "info" ? $("#info").title : document.title);
  $("#top [data-id=pause]").hidden = !!mode;
  drag = look = false;
  keys.clear();
  if (m && m !== "note" && document.pointerLockElement)
    document.exitPointerLock();
  ui.className = "";
  ui.scrollTop = 0;
  let h = "",
    back = btn("back", say("Back", "Retour")),
    close = btn("close", say("Close", "Fermer"));
  if (m === "note") {
    ui.className = "paper";
    h =
      say(
        "I’ve got the pizza. You pick the movie. Please, no more submarines.<br>— Jo<br>",
        "Je m’occupe de la pizza. Choisis le film. Plus de sous-marins, s’il te plaît.<br>— Jo<br>"
      ) +
      btn("close", say("Fold   ·   E", "Plier   ·   E")) +
      "   " +
      dollars(balance(s)) +
      keepsakes(s) +
      (s.pocket ? btn("atlas", say("Pocket map", "Plan de poche")) : "") +
      (s.rental >= 0 ? btn("receipt", say("Receipt", "Reçu")) : "");
  }
  if (m === "map")
    h =
      '<img style="width:min(100%,53vh)" src="' +
      directory.image.toDataURL() +
      '"><br>' +
      close;
  if (m === "inspect" || m === "read") {
    const f = { ...films[item], ...filmText(item) };
    ui.className = m;
    const avail =
      item === 1
        ? say("Out on loan", "Déjà loué")
        : s.adult
          ? say("Available · Free", "Disponible · Gratuit")
          : s.rental >= 0
            ? say("Rental paid", "Location payée")
            : say("Available · $3.49", "Disponible · 3,49 $");
    const tapeButton = (id: string, name: string, arrow: string) =>
      story ? "" : `<button data-id="${id}" aria-label="${name}" title="${name}">${arrow}</button>`;
    const previous = tapeButton("prevFilm", say("Previous tape", "Cassette précédente"), "←");
    const next = tapeButton("nextFilm", say("Next tape", "Cassette suivante"), "→");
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
          "</i></p>" + previous + btn("flip", say("Case", "Boîtier")) + next
        : '<header>' + previous + '<div aria-live="polite"><strong>' + f.title +
          '</strong><small>' + (story ? "" : (item + 1) + " / " + films.length + "　·　") +
          avail + "</small></div>" + next + '</header><div class="tapeActions">' +
          btn("flip", say("Flip", "Retourner") + " <kbd>F</kbd>") +
          btn("read", say("Large type", "Gros caractères") + " <kbd>R</kbd>")) +
      btn(
        "take",
        item === 1
          ? say("Out on loan", "Déjà loué")
          : s.carry === item
            ? say("Put back", "Replacer")
            : s.carry >= 0
              ? say("Swap tape", "Échanger")
              : say("Carry", "Prendre") + (m === "read" ? " · E" : " <kbd>E</kbd>"),
        item === 1 || (!s.adult && s.rental >= 0)
      ) +
      close + (m === "inspect" ? "</div>" : "");
  }
  if (m === "pay")
    h =
      "<h2>" +
      shopName(5) +
      "</h2>" +
      (s.carry < 0
        ? say(
            "Choose a tape from the back wall first.",
            "Choisis d’abord une cassette sur le mur du fond."
          )
        : "<p>" +
          filmTitle(s.carry) +
          "</p>" +
          btn(
            "scan",
            s.adult
              ? say("Borrow · Free", "Emprunter · Gratuit")
              : say("Scan tape · $3.49", "Louer · 3,49 $")
          )) +
      close;
  if (m === "receipt")
    h =
      receipt() +
      say(
        "<small>Jo is waiting at the bus stop.</small>",
        "<small>Jo t’attend à l’arrêt d’autobus.</small>"
      ) +
      close;
  if (m === "borrow")
    h =
      "<p>" +
      filmTitle(s.tape) +
      say(
        "</p><p>“You can keep it till Sunday.” — M.</p>",
        "</p><p>« Tu peux le garder jusqu’à dimanche. » — M.</p>"
      ) +
      close;
  if (m === "station") {
    caption(
      () => say("Headphones · ", "Casque d’écoute · ") + trackNames()[track]
    );
    h =
      "<h2>" +
      shopName(4) +
      say("   /   Headset 02", "   /   Casque 02") +
      "</h2>" +
      albums.map((a) => '<img src="' + a.image.toDataURL() + '">').join("") +
      "<p>" +
      trackNames()
        .map((n, i) => btn("track" + i, (track === i ? "♫  " : "") + n))
        .join("") +
      "</p>" +
      (s.adult
        ? say(
            "<small>“I kept side B for you.” — Lise</small>",
            "<small>« Je t’ai gardé la face B. » — Lise</small>"
          ) +
          btn(
            "mix",
            say("Take mixtape · Free", "Prendre la compilation · Gratuit")
          )
        : "<small>" +
          say("Lise’s pick", "Le choix de Lise") +
          "   /   " +
          trackNames()[0] +
          "</small>") +
      btn("close", say("Hang up", "Raccrocher"));
  }
  if (
    ["message", "home", "manage", "offers", "offer", "app", "reveal"].includes(
      m
    )
  ) {
    ui.className = "phone" + (m === "reveal" ? " align" : "");
    const shop = shops[app];
    h = say(
      "<header><strong>18:42</strong> Fri 18 Dec 2026　 ▰</header>",
      "<header><strong>18 h 42</strong> Ven. 18 déc. 2026　 ▰</header>"
    );
    if (m === "message")
      h +=
        say(
          "<h3>Jo</h3>I’ve got the pizza. You pick the movie. Put something on while I’m on the way?",
          "<h3>Jo</h3>Je m’occupe de la pizza. Choisis le film. Peux-tu mettre de la musique en m’attendant ?"
        ) +
        receipt() +
        (s.rental === 2
          ? say(
              "Still can’t believe they filed that under Legal Thrillers.<br>",
              "J’en reviens pas qu’ils aient classé ça dans les polars judiciaires.<br>"
            )
          : "") +
        btn("home", say("Home", "Accueil")) +
        close;
    if (m === "manage")
      h +=
        '<div class="homeTitle">' +
        say("Uninstall an app", "Désinstaller une appli") +
        "</div><small>" +
        say(
          "Pick an app to reopen its shop.",
          "Choisis une appli pour rouvrir sa boutique."
        ) +
        "</small>" +
        home(true) +
        btn("home", say("Cancel", "Annuler")) +
        close;
    if (m === "home")
      h +=
        '<div class="homeTitle">' + mallName() + '</div><small>' +
        (story
          ? say(
              "Choose a shop to get its app.",
              "Choisis une boutique pour obtenir son appli."
            )
          : say(
              "Choose a shop to visit or a coloured app to open.",
              "Choisis une boutique à visiter ou une appli en couleur à ouvrir."
            )) +
        "</small>" +
        home() +
        (s.apps.length
          ? btn("manage", say("Uninstall…", "Désinstaller…"))
          : "") +
        (s.apps.includes(4)
          ? player()
          : s.mix >= 0
            ? "<small>♫  " + trackNames()[s.mix] + "</small>"
            : "") +
        (s.movie >= 0 ? "<small>▶ " + filmTitle(s.movie) + "</small>" : "") +
        "<p>" +
        (story && s.apps.length < shops.length
          ? btn("offers", say("Get apps", "Obtenir des applis"))
          : "") +
        keepsakes(s) +
        (s.pocket && !s.apps.includes(0)
          ? btn("atlas", say("Pocket map", "Plan de poche"))
          : "") +
        (story
          ? btn("message", "Jo")
          : btn("hall", say("View the mall", "Voir les Galeries"))) +
        close +
        "</p>";
    if (m === "offers")
      h +=
        say("<h2>Get apps</h2>", "<h2>Obtenir des applis</h2>") +
        shops

          .filter((a) => !s.apps.includes(a.i))
          .map((a) => btn("offer" + a.i, a.mark + "  " + appName(a.i)))
          .join("") +
        "<p>" +
        btn("home", say("Home", "Accueil")) +
        "</p>";
    if (m === "offer")
      h +=
        "<h2>" +
        shop.mark +
        " " +
        appName(app) +
        "</h2><small>" + shopName(app) + "</small><p>" +
        (app < 4
          ? [
              say(
                "Live directions, right down to the side passage.",
                "Suis ton trajet en direct, même dans le passage de côté."
              ),
              say(
                "Black Ice · Free play, wherever you are.",
                "Verglas · Joue gratuitement où tu veux."
              ),
              say(
                "Shoot here or revisit the old angle.",
                "Prends une photo ici ou retrouve l’angle de 1998."
              ),
              say(
                "Precision stopwatch and blind ten-second challenge.",
                "Chronomètre de précision et défi de dix secondes à l’aveugle."
              ),
            ][app]
          : app >= 6
            ? [
                say(
                  "Your bookmark, on any page.",
                  "Retrouve ta page grâce à ton signet."
                ),
                say(
                  "Send Jo a note in seconds.",
                  "Envoie un mot à Jo en quelques secondes."
                ),
                say(
                  "Local headlines as they happen.",
                  "Les nouvelles du quartier en direct."
                ),
                say(
                  "Order from Rita’s without leaving home.",
                  "Commande chez Rita sans sortir de chez toi."
                ),
                say("Play Polar Night.", "Joue à Nuit polaire."),
                say("See your savings.", "Consulte ton épargne."),
                say("Take your favourite stereo home.", "Emporte ta chaîne stéréo préférée."),
                say("Have your supper bag delivered.", "Fais livrer ton sac d’épicerie."),
                say("Keep watching Snow Express at home.", "Continue L’Express des neiges chez toi."),
                say("Find the coat you tried on.", "Retrouve le manteau que tu as essayé."),
              ][app - 6]
            : app === 4
              ? say("Identify & play<br>“", "Reconnais et écoute<br>« ") +
                trackNames()[s.favourite] +
                say("” in full fidelity.", " » en haute fidélité.")
              : say(
                  "Watch any film instantly.<br>Even Below the Sound.",
                  "Regarde le film de ton choix.<br>Même Sous le détroit."
                )) +
        "</p>" +
        (clear()
          ? btn("install", say("Install", "Installer"))
          : say(
              "<p>Step into the centre of the hall to install.</p>",
              "<p>Place-toi au milieu du couloir pour installer l’appli.</p>"
            )) +
        back;
    if (m === "app")
      h +=
        "<h3>" +
        shop.mark +
        " " +
        appName(app) +
        "</h3>" +
        (app === 4 ? trackNames() : films.map((_, i) => filmTitle(i)))
          .map((n, i) =>
            btn(
              "pick" + i,
              ((app === 4 ? s.song : s.movie) === i ? "✓ " : "") + n
            )
          )
          .join("") +
        "<p>" +
        (app === 4 ? player() : "") +
        removeButton(app) +
        btn("home", say("Home", "Accueil")) +
        close +
        "</p>";
    if (m === "reveal")
      h +=
        home().replaceAll("<button", "<button disabled") +
        say("<p>Jo　 I’m outside.", "<p>Jo　 Je suis dehors.") +
        (s.movie === 1 ? say(" Oh, come on.", " Ah ben là !") : "") +
        "</p>" +
        btn("lower", say("Lower · Tab", "Baisser · Tab")) +
        btn("end", say("Step outside", "Sortir"));
  }
  if (m === "leave")
    h =
      "<p>" +
      (done(s)
        ? say("Meet Jo outside?", "Rejoindre Jo dehors ?")
        : s.adult
          ? say(
              "Pick a movie and a song for Jo.",
              "Choisis un film et une chanson pour Jo."
            )
          : say(
              "Rent a movie for Jo first.",
              "Loue d’abord un film pour Jo."
            )) +
      "</p>" +
      (done(s)
        ? btn("leave", say("Go to the bus stop", "Aller à l’arrêt"))
        : "") +
      close;
  if (m === "snow") {
    ui.style.background = "transparent";
    h = receipt() + btn("next", say("Catch the bus", "Prendre l’autobus"));
  } else ui.style.background = "";
  if (m === "info") {
    ui.className = "about";
    h = "<small>" + mallName() + "　/　Montréal</small><h2>" + document.title + "</h2>" +
      say(
        "<p>I used to live above a shopping mall.</p><p>Think of a Friday night in 1998. You go downstairs for a movie. The one you wanted is out. The clerk slips you a different tape, and for the next ten years it’s your favourite film.</p><p>You can still find the movie on your phone. Where do you go to run into the clerk?</p>",
        "<p>J’habitais au-dessus d’un centre commercial.</p><p>Imagine un vendredi soir en 1998. Tu descends louer un film. Celui que tu voulais est déjà loué. La commis te glisse une autre cassette et, pendant dix ans, c’est ton film préféré.</p><p>Le film, tu peux encore le trouver sur ton téléphone. Mais la commis, où est-ce que tu vas la recroiser&#8239;?</p>"
      ) +
      "<hr><p>" + say(
        "Explore the shops. Install an app and a shop closes. The people inside disappear. Uninstall it to bring them back.",
        "Explore les boutiques. Installe une appli et une boutique ferme. Les gens qui s’y trouvaient disparaissent. Désinstalle-la pour les faire revenir."
      ) + '</p><div class="aboutFoot">' + close +
      '<span class="aboutLinks"><a href="https://www.jasonwillems.com/sites" target="_blank" rel="noopener">' +
      say("More by Jason Willems ↗", "Par Jason Willems ↗") +
      '</a><a href="https://x.com/jasonwillems" target="_blank" rel="noopener" title="' +
      say("Jason Willems on X (Twitter)", "Jason Willems sur X (Twitter)") +
      '">@jasonwillems ↗' +
      '</a><a href="https://github.com/at1as/everything-must-go" target="_blank" rel="noopener" title="' +
      say("Source on GitHub", "Code source sur GitHub") +
      '">GitHub ↗</a></span></div>';
  }
  if (m === "pause") {
    ui.className = "pause";
    h =
      '<header><div><small>' +
      (story
        ? say("Friday Night · ", "Vendredi soir · ") + (s.adult ? "2026" : "1998")
        : mallName() + " · " + s.apps.length + say(" / 16 closed", " / 16 fermées")) +
      "</small><h2>" + document.title + "</h2></div>" +
      btn("close", say("Resume", "Reprendre")) + "</header>" +
      (story ? "" : say(
        "<p>Each app closes a shop. Uninstall it to bring the shop and its regulars back.</p>",
        "<p>Chaque appli ferme une boutique. Désinstalle-la, les lumières se rallument et les gens reviennent.</p>"
      )) +
      "<details><summary>" + say("Controls", "Commandes") + "</summary>" +
      (story ? "" : say(
        "<p>Pick a shop on the directory. Choose a face or a photo to read a note.</p>",
        "<p>Choisis une boutique dans le répertoire. Touche un visage ou une photo pour lire un mot.</p>"
      )) +
      say(
        "<p>WASD walk · Shift to run · Drag or arrows to look<br>E interact · C carried tape · Tab ",
        "<p>WASD marcher · Maj courir · Souris ou flèches pour regarder<br>E interagir · C cassette en main · Tab "
      ) +
      (s.adult ? say("phone", "téléphone") : say("note", "mot")) + "</p>" +
      (story ? "" : say(
        "<p>N next shop · B enter or leave · P note<br>H view mall · I close all · O open all<br>U undo closures · K save postcard on return</p>",
        "<p>N boutique suivante · B entrer ou sortir · P lire le mot<br>H voir les Galeries · I tout fermer · O tout rouvrir<br>U annuler les fermetures · K enregistrer la carte au retour</p>"
      )) +
      '</details><div class="settings">' +
      (["mute", "captions", "reduced", "low"] as const)
        .map((k, j) =>
          '<button data-id="' + k + '" aria-pressed="' + opt[k] + '">' +
          [
            say("Mute", "Couper le son"),
            say("Captions", "Sous-titres"),
            say("Reduced motion", "Réduire les animations"),
            say("Low quality", "Qualité réduite"),
          ][j] + "</button>"
        )
        .join("") +
      "</div><label>" + say("Sensitivity", "Sensibilité") +
      ' <input type=range min=.25 max=2 step=.05 value="' + opt.sensitivity + '"></label>' +
      '<div class="saveNote">' +
      (canSave() ? say(
        "Your walk and story save separately in this browser. Refreshing keeps your progress.",
        "La visite et l’histoire se sauvegardent séparément dans ce navigateur, même si tu actualises la page."
      ) : say(
        "Saving unavailable. New progress will be lost if you reload.",
        "Sauvegarde impossible. Si tu actualises la page, tu perdras tes derniers progrès."
      )) +
      '</div><div class="games">' +
      btn("switch", story
        ? say("Walk the mall", "Visiter les Galeries")
        : say("Friday Night, 1998", "Vendredi soir, 1998") +
          "<small>" + say("Story · Keyboard required", "Histoire · Clavier requis") + "</small>") +
      btn("new", say("New game…", "Nouvelle partie…")) +
      "</div>";
  }
  if (m === "new") {
    ui.className = "pause confirm";
    h =
      (story
        ? say(
            "<h2>Start over in 1998?</h2><p>This erases your story progress. Your walk stays as you left it.</p>",
            "<h2>Recommencer en 1998 ?</h2><p>Tu effaceras ta partie en mode histoire. Ta visite restera intacte.</p>"
          )
        : say(
            "<h2>Start a new walk?</h2><p>This reopens every shop and erases your choices. Your story stays as you left it.</p>",
            "<h2>Recommencer la visite ?</h2><p>Toutes les boutiques rouvriront et tes choix seront effacés. Ta partie en mode histoire restera intacte.</p>"
          )) +
      back + btn("reset", say("Erase & restart", "Effacer et recommencer"));
  }
  if (m === "end") {
    ui.className = "end";
    h =
      "<h1>" +
      document.title +
      "</h1><p>" + mallName() + "  ·  Montréal</p>" +
      btn("reset", say("Replay 1998", "Rejouer en 1998")) +
      btn("again", say("Replay 2026", "Rejouer en 2026"));
  }
  if (m === "print") {
    ui.className = "print";
    const i = printShop;
    const opposite = i ^ 1;
    h = '<figure><img alt="" src="' + portraits[i] + '"><figcaption>' + names(i) +
      '</figcaption></figure><section><small>' + shopName(i) +
      say(" · Friday, Dec 18", " · Vendredi 18 déc.") + '</small><p>' + inscription(i) +
      '</p></section><div>' +
      btn("print" + opposite, say("Across the hall · ", "En face · ") + names(opposite) + " ↻") +
      (s.apps.includes(i)
        ? btn("remove" + i, say("Bring back ", "Faire revenir ") + names(i))
        : btn("visit" + i, i === destination(yaw) && insideShop() < 0
          ? say("Go inside", "Entrer") : "→ " + shopName(i))) +
      close + "</div>";
  }
  if (m === "last") {
    ui.className = "last";
    h =
      "<h2>" +
      say(
        "Which one would you bring back?",
        "Quelle boutique ferais-tu revenir ?"
      ) +
      '</h2><div class="returns">' +
      directoryOrder
        .map(({ i }) =>
          btn(
            "remove" + i,
            '<img src="' + portraits[i] + '" alt=""><span>' +
              shopName(i) + "<small>" + names(i) + "</small><em>" + appName(i) + "</em></span>"
          )
        )
        .join("") +
      "</div>" +
      btn(
        "close",
        say("Stay in the empty mall", "Rester dans les Galeries vides")
      ) +
      btn("openAll", openLabel()) +
      (s.beforeWave?.apps.length ? btn("undoWave", "↶ " + undoLabel()) : "");
  }
  ui.innerHTML = h;
  if (m === "inspect") fitTape();
  if (m === "neighbour") browse(s, app, s.apps.includes(app));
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
function syncPose() {
  yaw = cam.rotation.y;
  pitch = cam.rotation.x;
}
function route(i: number, enter = false, callback?: () => void, hold = 0) {
  show("");
  captionTime = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  go(i, enter, opt.reduced, callback, hold);
  syncPose();
}
function change(i: number, add: boolean) {
  afterGate = "";
  const since = closing.get(i);
  if (
    !(add ? install(s, i, story ? clear() : insideShop() < 0) : uninstall(s, i))
  )
    return false;
  const duration = opt.reduced ? 0.22 : 1.7;
  // Smoothstep is symmetric, so reversing mid-shutter retains its position.
  closing.set(
    i,
    since === undefined
      ? clock
      : clock - Math.max(0, duration - (clock - since))
  );
  effect(add ? "gate" : "lift", i);
  caption(
    () =>
      (add
        ? say("Shutter lowering · ", "La grille descend · ")
        : say("Shutter rising · ", "La grille remonte · ")) + shopName(i)
  );
  if (i === 4) restart();
  if (!add) removeTool(i);
  transfer(i, add, opt.reduced);
  if (!story) {
    s.returned = !add && s.apps.length === shops.length - 1 ? i : -1;
    lastLight =
      add && s.apps.length === shops.length
        ? clock + (opt.reduced ? 0.52 : 2.26)
        : -1;
    if (lastLight >= 0) s.playing = false;
  } else cutaway = i;
  save();
  return true;
}
function browseRoom(i: number): void {
  const pointed = focusAction();
  if (pointed) return use(pointed);
  if (i === 4) return act("track0");
  if (i === 5) return inspect(s.carry >= 0 ? s.carry : 0);
  if (i >= 0) act(shops[i].action);
}
function act(a: string): void {
  const j = Number(a.match(/\d+$/)?.[0]);
  if (a === "switch") {
    save();
    story = !story;
    s = story ? restore(load("pin1")) : restore(load("pinWalk"), true);
    save();
    reset();
    return;
  }
  if (folding() && !mode && a !== "pause" && a !== "info") return;
  if (a.startsWith("remove")) {
    if (!s.apps.includes(j)) return;
    if (story) {
      change(j, false);
      return show("");
    }
    return route(j, false, () => change(j, false));
  }
  if (!story) {
    if (a === "wave" || a === "undoWave" || a === "openAll") {
      const opening = a !== "wave";
      if (closing.size || walking() || folding()) return;
      route(-1, false, () => {
        const changed = a === "openAll" ? openHall(s) : changeHall(s, opening);
        if (!changed) return;
        lastLight = -1;
        afterGate = "";
        waveStart = clock;
        startWave(s.apps, opening);
        for (const {i} of shops) {
          if (!s.apps.includes(i) && places[i].progress) removeTool(i);
        }
        save();
        caption(() => opening
          ? say("Chimes rising · The lights come back", "Carillons ascendants · Les lumières se rallument")
          : say("Chimes falling · Shutters down the hall", "Carillons descendants · Les grilles se ferment"));
      });
      return;
    }
    if (a === "postcard") {
      if (s.returned >= 0 && !closing.size) {
        savePostcard(s, clock, opt.reduced);
        effect("print");
        caption(() => say("Photo printer", "Imprimante photo"));
      }
      return;
    }
    // A second click mustn't turn the player away mid-flight. Remember one
    // destination, but keep the phone available for a deliberate reversal.
    if (
      closing.size &&
      (["hall", "question", "previous", "next"].includes(a) ||
        a.startsWith("visit"))
    ) {
      if (mode) show("");
      if (lastLight < 0) afterGate = a;
      return;
    }
    const i = destination(yaw);
    if (a.startsWith("print")) {
      printShop = j;
      effect("fold");
      return show("print");
    }
    if (a === "question" || (a === "hall" && s.apps.length === shops.length)) {
      return question();
    }
    if (a === "hall") return route(-1);
    if (a.startsWith("visit")) {
      if (i === j && insideShop() < 0 && !s.apps.includes(j))
        return route(j, true);
      return route(j);
    }
    if (a === "next" || a === "previous")
      return route(nextShop(yaw, a === "next" ? 1 : -1));
    if (a === "toggle") {
      if (i >= 0 && !closing.has(i)) {
        const add = !s.apps.includes(i);
        route(i, false, () => change(i, add));
      }
      return;
    }
    if (a === "enter") {
      if (i >= 0 && !s.apps.includes(i) && !closing.has(i)) route(i, true);
      return;
    }
    if (a === "stepout") {
      if (insideShop() >= 0) route(insideShop());
      return;
    }
    if (a === "browse") return browseRoom(insideShop());
    if (a === "use") return use(aim());
  } else if (a.startsWith("visit")) {
    app = j;
    return show("offer");
  }
  if (mode === "neighbour" && !["back", "close", "home"].includes(a)) {
    browseAction(s, app, a);
    if (app === 12)
      caption(() => say("Stereo demo · Sacha’s tape", "Démo stéréo · Cassette de Sacha"));
    if (app === 13)
      caption(() => a === "deliverBag"
        ? say("Doorbell", "Sonnette")
        : say("Paper bag rustling", "Froissement du sac en papier"));
    if (a.startsWith("seat"))
      caption(() => say("Ticket punch", "Poinçon du billet"));
    if (app === 15 && a.startsWith("coat")) {
      places[15].people.wear(s.coat);
      caption(() => say("Coat rustling", "Froissement du manteau"));
    }
    if (a === "ticket")
      caption(() => say("Ticket printer", "Imprimante à billets"));
    if (a === "credit")
      caption(() => say("Deposit confirmed", "Dépôt confirmé"));
    save();
    return;
  }
  if (mode === "tool" && !["back", "close", "home"].includes(a))
    return toolAction(a, s, save);
  const shop = shops.find((sh) => sh.action === a);
  if (shop && shop.i >= 6) {
    app = shop.i;
    effect("fold");
    return show("neighbour");
  }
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
  if (a === "prevFilm" || a === "nextFilm")
    return inspect(
      (item + films.length + (a === "prevFilm" ? -1 : 1)) % films.length
    );
  if (a === "flip") {
    if (mode === "read") return show("inspect");
    angle += Math.PI;
    return;
  }
  if (a === "take") {
    if (item !== 1 && (s.adult || s.rental < 0)) {
      s.carry = s.carry === item ? -1 : item;
      hint = 0;
      effect("close");
      save();
      show("");
    }
    return;
  }
  if (a === "scan") {
    if (mode === "pay" && s.carry >= 0 && (s.adult || s.rental < 0)) {
      if (s.adult) s.movie = s.tape = s.carry;
      else {
        s.paidFrom = balance(s);
        s.rental = s.carry;
      }
      s.carry = -1;
      effect("pay");
      caption(() =>
        say(
          "Scanner chirps · printer ratchets",
          "Bip du lecteur · crépitement de l’imprimante"
        )
      );
      save();
      show(s.adult ? "borrow" : "receipt");
    }
    return;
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
    if (mode === "offer" && change(app, true)) return show("app");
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
    caption(() =>
      say(
        "Doors slide apart · wind from outside",
        "Les portes coulissent · le vent s’engouffre"
      )
    );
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
    const {
      rental,
      favourite,
      paidFrom,
      best,
      strip,
      wound,
      pocket,
      destination,
      book,
      page,
      letter,
      sent,
      edition,
      dish,
      order,
      game,
      stars,
      stamps,
      stereo,
      bag,
      seat, coat, filmFrame,
    } = s;
    s = story ? fresh() : walkSave();
    if (a === "again")
      Object.assign(s, {
        rental,
        favourite,
        paidFrom,
        best,
        strip,
        wound,
        pocket,
        destination,
        book,
        page,
        letter,
        sent,
        edition,
        dish,
        order,
        game,
        stars,
        stamps,
        stereo,
        bag,
        seat, coat, filmFrame,
        adult: true,
      });
    save();
    reset();
    return;
  }
  if (["mute", "captions", "low", "reduced"].includes(a)) {
    const k = a as Exclude<keyof typeof opt, "sensitivity">;
    opt[k] = !opt[k];
    if (!opt.captions) captionTime = 0;
    save();
    size();
    const scroll = ui.scrollTop;
    const shortcuts = ui.querySelector("details")?.open;
    show("pause");
    if (shortcuts) ui.querySelector("details")?.setAttribute("open", "");
    ui.scrollTop = scroll;
    ui.querySelector<HTMLButtonElement>('[data-id="' + k + '"]')?.focus({ preventScroll: true });
    return;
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
listenWalk(act);
ui.onclick = (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (!b) return;
  const id = b.dataset.id!;
  act(id);
  // Some actions rebuild the panel, dropping keyboard focus between presses.
  if (e.detail === 0 && !b.isConnected)
    ui.querySelector<HTMLButtonElement>('[data-id="' + id + '"]:enabled')?.focus();
};
ui.oninput = (e) => {
  if ((e.target as HTMLInputElement).type !== "range") return;
  opt.sensitivity = +(e.target as HTMLInputElement).value;
  save();
};
function use(a = aim()) {
  if (!story && a === "exit") return show("home");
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
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  gesture();
  const k = e.key.toLowerCase();
  const inInput = e.target instanceof HTMLInputElement;
  if (k.startsWith("arrow") && inInput) return;
  if (k === "tab" || k.startsWith("arrow")) e.preventDefault();
  // Tab raises or lowers the phone and Jo’s note. In shop panels (or inside
  // a text/number input) it moves between controls instead of dismissing.
  const phone = ui.classList.contains("phone");
  if (k === "tab" && mode && ((!phone && !["note", "lower", "last"].includes(mode)) || inInput)) {
    const controls = Array.from(ui.querySelectorAll<HTMLElement>(
      "button:enabled, input:enabled, summary, a[href]"
    )).filter(el => el.getClientRects().length);
    const i = controls.indexOf(document.activeElement as HTMLElement);
    const n = controls.length;
    if (n) controls[e.shiftKey ? (i <= 0 ? n - 1 : i - 1) : (i + 1) % n].focus();
    return;
  }
  if (k === "enter" && inInput && mode === "tool") {
    e.preventDefault();
    ui.querySelector<HTMLButtonElement>("[data-id=alarm]")?.click();
    return;
  }
  if (!e.repeat && k === "l" && !inInput) {
    updateLanguage(language === "fr" ? "en" : "fr");
    return;
  }
  if (e.repeat || (!story && walking() && !mode && k !== "escape")) return;
  if (!mode && e.shiftKey) keys.add("shift");
  if (folding() && !mode && k !== "escape") return;
  if (!story && (!mode || mode === "last")) {
    if (k === "u" && s.beforeWave) return act("undoWave");
    if (k === "o" && s.apps.length) return act("openAll");
    if (k === "i" && s.apps.length < shops.length) return act("wave");
  }
  if ((phone || ["last", "note", "print"].includes(mode)) && k.startsWith("arrow")) {
    const choices = Array.from(
      ui.querySelectorAll<HTMLElement>("button:enabled, input:enabled, summary")
    ).filter(el => el.getClientRects().length);
    const index = choices.indexOf(document.activeElement as HTMLElement);
    if (!choices.length) return;
    const stride = ["home", "manage", "last"].includes(mode) ? 2 : 1;
    const offset = k === "arrowup" ? -stride : k === "arrowdown" ? stride : k === "arrowleft" ? -1 : 1;
    choices[
      index < 0 ? 0 : (index + offset + choices.length) % choices.length
    ].focus();
    return;
  }
  if (mode === "print" && k === "p") return act("print" + (printShop ^ 1));
  if (mode === "last" && k === "tab") return show("home");
  if (!mode && !story) {
    const room = insideShop();
    if (k === "h") return act("hall");
    if (k === "k" && $("#hint [data-id=postcard]")) return act("postcard");
    if (k === "p" && !closing.size && destination(yaw) >= 0)
      return act("print" + destination(yaw));
    if (k === "n") return act("next");
    if (k === "b") return act(room >= 0 ? "stepout" : "enter");
    if (k === "e") {
      if (room >= 0) return browseRoom(room);
      if (aim() && destination(yaw) < 0) return use();
      if (destination(yaw) < 0) return show("home");
      return act("toggle");
    }
    if ("wasd".includes(k) || k.startsWith("arrow")) {
      if (closing.size) return;
      pointer = undefined;
      freeLook();
    }
  }
  if (k === "tab" && mode !== "end") {
    if (["lower", "reveal"].includes(mode))
      return show(mode === "lower" ? "reveal" : "lower");
    if (!mode || mode === "note" || phone)
      show(mode ? "" : s.adult ? "home" : "note");
    return;
  }
  if (mode === "lower" && k === "e") return show("reveal");
  if (["snow", "end", "transition", "lower"].includes(mode)) return;
  if (k === "escape") {
    if (mode === "reveal") return show("lower");
    return mode ? act("back") : show("pause");
  }
  if (k === " " && e.target instanceof HTMLButtonElement) return;
  if (mode === "tool" && !inInput && (k === " " || k === "e")) {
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
let outsidePress: PointerEvent | undefined;
let pointerX = 0, pointerY = 0;
onblur = () => {
  outsidePress = undefined;
  keys.clear();
  look = drag = false;
};
onpointerdown = (e) => {
  if (!e.isPrimary) return;
  gesture();
  outsidePress = undefined;
  if (e.target !== canvas || e.button !== 0) return;
  pointer = undefined;
  pointerX = e.clientX;
  pointerY = e.clientY;
  if (mode && !["snow", "end", "transition", "lower"].includes(mode))
    outsidePress = e;
  if (!mode && !story && (walking() || closing.size || folding())) return;
  if (mode === "inspect") {
    drag = true;
    return;
  }
  if (mode) return;
  if (document.pointerLockElement) use();
  else {
    look = true;
    wait = 0;
  }
};
onpointerup = (e) => {
  if (!e.isPrimary) return;
  const down = outsidePress;
  outsidePress = undefined;
  if (down && mode && e.target === canvas && down.pointerId === e.pointerId &&
      Math.hypot(down.clientX - e.clientX, down.clientY - e.clientY) < 5) {
    if (mode === "reveal") return show("lower");
    return act("close");
  }
  if (look && !mode && wait < 5) {
    if (!story) {
      const px = (e.clientX * 2) / innerWidth - 1,
        py = 1 - (e.clientY * 2) / innerHeight;
      scenePick(px, py)?.run();
    } else if (aim()) use();
    else canvas.requestPointerLock()?.catch(() => {});
  }
  look = drag = false;
};
let pointer: { x: number; y: number } | undefined;
let watching = -1,
  noticedAt = 0,
  lastDetail = "";
onpointercancel = () => { outsidePress = undefined; look = drag = false; };
onpointermove = (e) => {
  if (!e.isPrimary) return;
  // Touch browsers can report zero movementX/Y throughout a swipe.
  const dx = e.pointerType === "touch" ? e.clientX - pointerX : e.movementX;
  const dy = e.pointerType === "touch" ? e.clientY - pointerY : e.movementY;
  pointerX = e.clientX;
  pointerY = e.clientY;
  pointer =
    e.pointerType !== "touch" && e.target === canvas && !look && e.clientY >= 8
      ? {
          x: (e.clientX * 2) / innerWidth - 1,
          y: 1 - (e.clientY * 2) / innerHeight,
        }
      : undefined;
  if (outsidePress && Math.hypot(e.clientX - outsidePress.clientX, e.clientY - outsidePress.clientY) >= 5)
    outsidePress = undefined;
  if (drag) {
    angle += dx * 0.015;
    return;
  }
  if (!mode && (document.pointerLockElement || look)) {
    wait += Math.abs(dx) + Math.abs(dy);
    if (e.pointerType === "touch" && wait < 5) return;
    if (!story) freeLook();
    yaw -= dx * 0.002 * opt.sensitivity;
    pitch -= dy * 0.002 * opt.sensitivity;
  }
};
window.addEventListener("pagehide", () => {
  if (mode === "neighbour" && app === 14) save();
});
let stride = 0;
function frame(now: number) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  const frozen = !firstFrame && (mode === "pause" || mode === "new" || mode === "info");
  if (!frozen) {
    clock += dt;
    if (started) hint -= dt;
    if (unfold && mode === "note" && hint < 4) show("");
    if (folding() && advanceWave(clock - waveStart, opt.reduced)) {
      if (s.apps.length === shops.length) lastLight = clock;
      else captionTime = 0;
    }
    for (const [i, when] of closing) {
      const add = s.apps.includes(i);
      const f = Math.min(1, (clock - when) / (opt.reduced ? 0.22 : 1.7));
      const eased = f * f * (3 - 2 * f);
      places[i].progress = add ? eased : 1 - eased;
      if (f === 1) {
        closing.delete(i);
        if (!add && !opt.reduced) places[i].people.greet(clock);
        if (add || story) effect(add ? "land" : "chime", i);
        else {
          welcome(i);
          const paired = !s.apps.includes(i ^ 1);
          caption(() => paired
            ? say("Door chime · An answer across the hall", "Carillon · Un autre lui répond en face")
            : say("Door chime · ", "Carillon · ") + shopName(i));
        }
      }
    }
  }
  if (afterGate && !closing.size && !mode && !walking()) {
    const pending = afterGate;
    afterGate = "";
    act(pending);
  }
  if (
    !story &&
    lastLight >= 0 &&
    !mode &&
    !walking() &&
    !closing.size &&
    clock >= lastLight
  )
    question();
  const key = (k: string) => Number(keys.has(k));
  if (!mode && !story && walking()) {
    const { x, z } = pos;
    advance(dt);
    syncPose();
    stride += Math.hypot(pos.x - x, pos.z - z);
    if (stride > 1.15 && !opt.reduced) {
      effect("step");
      stride = 0;
    }
  } else if (!mode) {
    yaw += (key("arrowleft") - key("arrowright")) * dt * 1.6;
    pitch += (key("arrowup") - key("arrowdown")) * dt * 1.3;
    const f = key("w") - key("s"),
      r = key("d") - key("a"),
      v = (dt * (key("shift") ? 5.15 : 2.68)) / Math.max(1, Math.hypot(f, r));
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
  // Keep the full width of the sign and counter at tall window sizes.
  const indoors = Math.max(0, Math.min(1, Math.abs(pos.x) - 2.14));
  // The displays by the métro extend to both edges of the counter.
  const display = pos.z < shops[12].z + 3 ? indoors : 0;
  const span = Math.max(
    0.635 + 0.13 * Math.max(0, Math.min(1, (pos.z - 7) / 3)),
    0.635 + 0.253 * indoors + 0.22 * display
  );
  // At the video counter a tall phone needs room for both recommendations,
  // one on either side of the shelf. Ease into the wider view at the doorway.
  const video = Math.max(0, Math.min(1, pos.x - 2.14, 2.5 - Math.abs(pos.z - shops[5].z)));
  const fov = Math.min(
    112 + 13 * video,
    Math.max(68 + 8 * display, (360 / Math.PI) * Math.atan(span / cam.aspect))
  );
  const view = fov - (opt.reduced ? 0 : waveZoom());
  if (cam.fov !== view) {
    cam.fov = view;
    cam.updateProjectionMatrix();
  }
  cam.updateMatrixWorld();
  held.visible = mode === "inspect";
  rotation += (angle - rotation) * (opt.reduced ? 1 : 1 - Math.exp(-16 * dt));
  // As the spine turns toward the camera, leave room for the near corners.
  held.position.set(0, 0, -0.32 - 0.085 * Math.abs(Math.sin(rotation)));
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
    places.map((p) => p.progress > 0.15),
    opt.mute || mode === "pause" || mode === "new" || mode === "end",
    closing.has(1)
  );
  if (frozen && !dirty) {
    toolFrame(s, false, false, save);
    if (captionTime > 0 && (captionTime -= dt) <= 0) $("#cc").textContent = "";
    requestAnimationFrame(frame);
    return;
  }
  dirty = false;
  // A brief reverse angle leaves the story player's walking position intact.
  const shot =
    story &&
    closing.has(cutaway) &&
    !opt.reduced &&
    (!mode || ui.classList.contains("phone"));
  const saved = shot ? pos.clone() : null;
  if (shot) {
    place(outside(cutaway));
    cam.updateMatrixWorld();
  }
  animate(clock, s.adult, s.wound, opt.reduced, s.stamps, firstFrame ? -1 : mode ? 0 : dt,
    story ? null : guidedRow(), watching, s.returned);
  if (mode === "neighbour" && app === 14) filmTick(s, dt, save);
  toolFrame(
    s,
    mode === "tool",
    !mode && insideShop() < 0 && (story || navigating()),
    save
  );
  draw(undefined, clock, opt.reduced);
  if (firstFrame) {
    const opening = document.getElementById("opening");
    if (opening) {
      // Keep the guide readable even if loading took only a fraction of a second.
      $("#dock").append($("#quickGuide"));
      opening.remove();
    }
    firstFrame = false;
  }
  if (shot) drawWalk(s, mode, yaw, "", closing, dt, true, true);
  if (saved) {
    pos.copy(saved);
    cam.rotation.set(pitch, yaw, 0, "YXZ");
    cam.updateMatrixWorld();
  }
  drawPrompts(dt, shot);
  if ((captionTime -= dt) < 0) $("#cc").textContent = "";
  requestAnimationFrame(frame);
}

function focusAction() {
  if (!story && insideShop() === 5) {
    // Once a tape is in hand, make checkout reachable even on a narrow
    // screen where the register is just out of view. Cases still take taps.
    if (s.carry >= 0) return "pay";
    const customer = notice(5, 0, 0);
    if (customer >= 0) return String(recommendation(customer));
  }
  return aim();
}
function actionName(a: string) {
  return a
    ? (films[+a] && filmTitle(+a)) ||
      (
        {
          atlas: say("Tickets & pocket map", "Billets et plan de poche"),
          arcade: say(
            "Black Ice · Brake on ice",
            "Verglas · Freiner sur la glace"
          ),
          booth: say("Three exposures", "Trois poses"),
          watch: say("Pick up chronograph", "Examiner le chronographe"),
          map: say("Directory", "Répertoire"),
          pay: say("Checkout", "Caisse"),
          exit: story
            ? say("Bus stop", "Arrêt d’autobus")
            : say("Phone", "Téléphone"),
          books: activity(6),
          mail: activity(7),
          paper: activity(8),
          diner: activity(9),
          boxes: activity(10),
          passbook: activity(11),
          hifi: activity(12),
          produce: activity(13),
          cinema: activity(14),
          fitting: activity(15),
        } as Record<string, string>
      )[a] ||
      say("Listen · ", "Écouter · ") + trackNames()[+a.slice(-1)]
    : "";
}

// Hover and click have one hit test, including at oblique angles.
function scenePick(x: number, y: number): {label: string, run: () => void, i?: number, person?: number} | undefined {
  const id = destination(yaw), room = insideShop();
  const pick = aim(x, y, true);
  const walkTo = (i: number) => ({
    label: "→ " + shopName(i), run: () => route(i), i,
  });
  if (pick === "map") {
    const i = directoryAt(x, y);
    if (i >= 0) return walkTo(i);
  }
  if (room === 5) {
    const person = notice(5, x, y);
    if (person >= 0) {
      const film = recommendation(person);
      return {label: filmTitle(film), person, run: () => inspect(film)};
    }
  }
  if (pick) {
    const [counter, choice] = pick.split(":");
    const slot = Number(choice?.slice(-1));
    const label = !choice ? actionName(counter)
      : room === 15 ? coats[slot].name()
      : room === 12 ? stereos[slot].model : produce[slot].name();
    return {label, run: () => {
      use(counter);
      if (choice) act(choice);
    }};
  }
  // Inside, only the actual cases, displays and people are clickable.
  // Tapping empty space while looking around should never open a panel.
  if (room >= 0) return;
  const surface = facadeAt(x, y);
  const customer = regularAt(x, y);
  if (surface?.kind === "print" || customer) {
    const i = customer?.i ?? surface!.i;
    return {
      label: names(i) + say(" · Read note", " · Lire le mot"),
      i, person: customer?.person, run: () => act("print" + i),
    };
  }
  const front = surface?.i ?? storefront(x, y);
  if (front < 0) return;
  if (front !== id) return walkTo(front);
  const closed = s.apps.includes(id);
  if (surface) return {
    i: id,
    label: (closed ? say("Uninstall ", "Désinstaller ") : say("Install ", "Installer ")) + appName(id),
    run: () => act("toggle"),
  };
  return {
    i: id,
    label: closed ? say("Open ", "Ouvrir ") + appName(id) : say("Go inside", "Entrer"),
    run: () => act(closed ? "app" + id : "enter"),
  };
}
function drawPrompts(dt: number, shot: boolean) {
  const prompt = mode ? "" : actionName(focusAction());
  if (!shot) drawWalk(s, mode, yaw, prompt, closing, dt, story, false, opt.reduced);
  const id = destination(yaw);
  const hover = !mode && !story && !walking() && !closing.size && !folding() && !look ? pointer : undefined;
  const hit = hover && scenePick(hover.x, hover.y);
  const person = hit?.person ??
    (!mode && !story && !walking() && !look && insideShop() >= 0
      ? notice(id, hover?.x ?? 0, hover?.y ?? 0) : -1);
  if (person !== watching) {
    watching = person;
    noticedAt = clock;
  }
  canvas.style.cursor = look ? "grabbing" : hit ? "pointer" : "";
  const tag = $("#hover");
  if (tag.textContent !== (hit?.label ?? "")) tag.textContent = hit?.label ?? "";
  if (hit && hover) {
    const px = (hover.x + 1) * innerWidth / 2, py = (1 - hover.y) * innerHeight / 2;
    tag.style.left = Math.max(8, Math.min(px + 16, innerWidth - tag.offsetWidth - 8)) + "px";
    // Keep the counter prompt below the masthead when the pointer is near the top.
    tag.style.top = Math.max(76, py > innerHeight - 70 ? py - 49 : py + 17) + "px";
  }
  const detail = $("#detail");
  const line = person >= 0 && clock - noticedAt > 0.48
      ? observation(person)
      : hit && hit.i !== undefined && hit.i !== id && person < 0
        ? shopName(hit.i) + "　·　" + names(hit.i)
        : "";
  if (lastDetail !== line) {
    lastDetail = line;
    detail.innerHTML = line;
  }
  tip.textContent = !story
    ? ""
    : mode === "lower"
      ? say("Tab   Raise phone", "Tab   Lever le téléphone")
      : prompt
        ? "E   " + prompt
        : !mode && s.carry >= 0 && pos.x > 3 && pos.z > 1
          ? "C   " +
            filmTitle(s.carry) +
            say(
              "   ·   Scan at CHECKOUT or swap on the shelf",
              "   ·   Passe à la CAISSE ou change de cassette"
            )
          : "";
  $("#dot").style.display =
    mode || (!story && insideShop() < 0) ? "none" : "block";
  intro.textContent =
    story && (!mode || mode === "note") && hint > 0
      ? (s.adult ? "2026" : say("18 Dec 1998", "18 déc. 1998")) +
        say(
          "   ·   18:42     /     WASD walk   ·   Drag or arrows look   ·   E interact   ·   Tab ",
          "   ·   18 h 42     /     WASD pour marcher   ·   Souris pour regarder   ·   E pour interagir   ·   Tab "
        ) +
        (s.adult ? say("phone", "téléphone") : say("note", "mot")) +
        say("   ·   Esc pause", "   ·   Échap pause")
      : "";
}
updateLanguage();
reset();
requestAnimationFrame(frame);
