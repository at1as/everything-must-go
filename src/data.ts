export const shops = [
  ["Atlas Travel", "Voyages Atlas", "✈", "#5ed6cc", "Maps", "chimes", "atlas"],
  ["25¢ Arcade", "Arcade 25¢", "★", "#ec7eb0", "Games", "blips", "arcade"],
  ["Minute Photo", "Photo Minute", "◉", "#ffce52", "Camera", "flash", "booth"],
  [
    "Midnight Watches",
    "Horlogerie Minuit",
    "◷",
    "#80baff",
    "Clock",
    "tick",
    "watch",
  ],
  ["Side B Records", "Face B", "♫", "#78d9af", "Music", "hook", "station"],
  ["Pine Video", "Vidéo du Pin", "▶", "#ff934f", "Video", "tape", "shelf"],
  ["Moon Books", "Librairie Lune", "❧", "#ceb0ff", "Books", "paper", "books"],
  ["Post Office", "Bureau de poste", "✉", "#ff8482", "Email", "stamp", "mail"],
  ["Evening News", "Presse du soir", "▤", "#b0e27e", "News", "press", "paper"],
  ["Rita’s Diner", "Chez Rita", "♨", "#ffc261", "Uber Eats", "grill", "diner"],
  [
    "North Pixel Games",
    "Pixels Nord",
    "◆",
    "#88e4ff",
    "App Store",
    "chip",
    "boxes",
  ],
  [
    "Pine Bank",
    "Caisse du Pin",
    "▥",
    "#ffdc85",
    "Mobile Banking",
    "coins",
    "passbook",
  ],
  ["Pine Electronics", "Électronique du Pin", "ϟ", "#6bf0ea", "Amazon", "stereo", "hifi"],
  ["Maple Market", "Marché de l’Érable", "♧", "#c6eb77", "Amazon Fresh", "scale", "produce"],
  ["Starlight Cinema", "Cinéma Étoile", "N", "#ff696b", "Netflix", "projector", "cinema"],
  ["Velvet Clothing", "Mode Velours", "S", "#ffcee8", "SHEIN", "hanger", "fitting"],
].map(([nameEn, nameFr, mark, color, app, sound, action], i) => ({
  nameEn,
  nameFr,
  mark,
  color,
  app,
  sound,
  action,
  i,
  side: i % 2 ? 1 : -1,
  // Keep Pass 1 and 2 IDs stable. New pairs extend the hall toward the métro.
  z: i < 6 ? Math.floor(i / 2) * 6 - 8 : -14 - Math.floor((i - 6) / 2) * 6,
}));
export const directoryOrder = [...shops].sort(
  (a, b) => a.z - b.z || a.side - b.side
);
export const tour = [5, 4, 2, 3, 1, 0, 6, 7, 9, 8, 10, 11, 13, 12, 14, 15];
export const farEnd = directoryOrder[0].z - 2.8;
export const experiences = [
  "Plan a trip",
  "Play Black Ice",
  "Take a photo strip",
  "Wind the watch",
  "Try the headphones",
  "Browse the tapes",
  "Read a book",
  "Send a postcard",
  "Read the evening edition",
  "Order at the counter",
  "Turn over a box",
  "Take a number",
  "Try the stereos",
  "Pack a bag for supper",
  "Choose a cinema seat",
  "Try on a coat",
];
export const tracks = ["Rue des Pins", "Taxi de nuit", "Décembre en juin"];
export const films = [
  [
    "Last Bus to Laval",
    1997,
    94,
    "A dispatcher hears a passenger calling from a route that closed nine winters ago. Every time she answers, the bus gets one stop closer to her house.",
    "Don’t read the back. I’m serious. — M.",
    "#12374c",
    "#bdcfcd",
  ],
  [
    "Below the Sound",
    1995,
    116,
    "A submarine picks up a weather forecast recorded tomorrow. In the background the cook can hear his daughter practising scales.",
    "Due back Dec. 21. — M.",
    "#021b33",
    "#26b4bb",
  ],
  [
    "Two for the Weekend",
    1994,
    101,
    "Two strangers double-book a cottage and decide to pass as newlyweds to save the deposit. At breakfast the owner asks them to witness a will.",
    "Filed under Legal Thrillers. Twice.",
    "#e84639",
    "#ffcb80",
  ],
  [
    "The Second Negative",
    1998,
    87,
    "A one-hour photo technician keeps developing pictures of her own walk home. On Friday the woman in the pictures crosses the street to meet the photographer.",
    "Shot entirely between four and five.",
    "#291635",
    "#db574e",
  ],
  [
    "Little Avalanche",
    1989,
    78,
    "A runaway snowball collects a whole village on its way down the hill. Inside, the school band refuses to stop playing.",
    "Every flake is a paper cutout.",
    "#5756ae",
    "#f6b6d2",
  ],
  [
    "Radio Saint-Paul",
    1992,
    105,
    "An overnight DJ auctions off his record collection to save the station. The same woman buys every record and asks him to play the other side.",
    "Stay through the dead air.",
    "#983d24",
    "#ffd342",
  ],
  [
    "A Mile of Sky",
    1976,
    121,
    "A retired bush pilot agrees to fly a wedding cake north in a leaking plane. At the first fuel stop he finds the groom hiding under a tarp.",
    "The cake gets a stunt double.",
    "#226e91",
    "#ffd997",
  ],
  [
    "Visitor for Dinner",
    1986,
    93,
    "A tiny moon lands in the soup at a family reunion. By dessert the tides have turned against Aunt Rita.",
    "Includes the original 3-D gravy scene.",
    "#241445",
    "#8bcc80",
  ],
].map(([title, year, time, copy, note, a, b]) => ({
  title: String(title),
  meta: year + "   /   " + time + " min",
  copy: String(copy),
  note: String(note),
  a: String(a),
  b: String(b),
}));
export const filmFrames = 12 * 12; // twelve seconds of film at 12 fps
// Only the walk can close the hall in one go. Keep the old order, including
// any installed music, without rolling back the player's activity saves.
type Layout = { apps: number[]; song: number; playing: boolean; returned: number };
export const fresh = () => ({
  version: 1,
  book: 0,
  page: 0,
  letter: 0,
  sent: -1,
  dish: 0,
  order: -1,
  delivery: -1,
  edition: 0,
  destination: -1,
  spent: 0,
  paidFrom: 1500,
  best: -1,
  strip: "",
  recent: "",
  snap: "",
  wound: false,
  pocket: false,
  adult: false,
  rental: -1,
  carry: -1,
  favourite: 0,
  plays: [0, 0, 0],
  apps: [] as number[],
  beforeWave: null as Layout | null,
  returned: -1,
  movie: -1,
  song: -1,
  tape: -1,
  mix: -1,
  playing: false,
  game: 0,
  stars: 0,
  stamps: 0,
  stereo: 0,
  homeStereo: -1,
  bag: 0,
  deliveredBag: 0,
  seat: -1,
  coat: 0,
  savedCoat: -1,
  filmFrame: 0,
});
export type State = ReturnType<typeof fresh>;
export const walkSave = () => ({ ...fresh(), adult: true });
function soleReturn({ apps, returned }: Layout) {
  return apps.length === shops.length - 1 && Number.isInteger(returned) &&
    !!shops[returned] && !apps.includes(returned);
}
function validLayout(v: Layout) {
  return Array.isArray(v.apps) && v.apps.length < shops.length &&
    new Set(v.apps).size === v.apps.length &&
    v.apps.every(i => Number.isInteger(i) && !!shops[i]) &&
    Number.isInteger(v.song) && v.song >= -1 && v.song < 3 &&
    typeof v.playing === "boolean" && (!v.playing || v.song >= 0) &&
    (v.returned === -1 || soleReturn(v));
}
export function restore(raw: string, walk = false) {
  try {
    const s: State = JSON.parse(raw);
    if (
      s.version === 1 &&
      typeof s.adult === "boolean" &&
      typeof s.playing === "boolean" &&
      [s.rental, s.carry, s.movie, s.tape].every(
        (i) => Number.isInteger(i) && i >= -1 && i < 8
      ) &&
      [s.song, s.mix, s.favourite].every(
        (i) => Number.isInteger(i) && i >= -1 && i < 3
      ) &&
      s.favourite >= 0 &&
      Array.isArray(s.plays) &&
      s.plays.length === 3 &&
      s.plays.every(Number.isFinite) &&
      Array.isArray(s.apps) &&
      s.apps.every((i) => Number.isInteger(i) && !!shops[i]) &&
      (walk ? s.adult && s.rental === -1 : !s.adult || s.rental >= 0) &&
      (!s.playing || s.song >= 0) &&
      new Set(s.apps).size === s.apps.length &&
      (s.adult || !s.apps.length) &&
      s.rental !== 1 &&
      s.carry !== 1
    ) {
      const result = { ...fresh(), ...s };
      if (!walk || !soleReturn(result)) result.returned = -1;
      if (!walk || !result.beforeWave || !validLayout(result.beforeWave))
        result.beforeWave = null;
      for (const k of [
        "stereo",
        "homeStereo",
        "seat",
        "coat",
        "savedCoat",
        "game",
        "dish",
        "book",
        "letter",
        "sent",
        "order",
        "delivery",
        "edition",
        "destination",
        "page",
      ] as const) {
        const first = fresh()[k];
        if (!Number.isInteger(result[k]) || result[k] < first || result[k] > 2)
          result[k] = first;
      }
      if (!Number.isInteger(result.filmFrame) || result.filmFrame < 0 || result.filmFrame > filmFrames)
        result.filmFrame = 0;
      // Each bit represents one crate, independent of the other two.
      for (const k of ["bag", "deliveredBag"] as const)
        if (!Number.isInteger(result[k]) || result[k] < 0 || result[k] > 7)
          result[k] = 0;
      for (const k of ["strip", "recent", "snap"] as const)
        if (
          typeof result[k] !== "string" ||
          !/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(result[k])
        )
          result[k] = "";
      if (
        !Number.isInteger(result.spent) ||
        result.spent < 0 ||
        result.spent > 1151
      )
        result.spent = 0;
      if (
        !Number.isInteger(result.paidFrom) ||
        result.paidFrom < 349 ||
        result.paidFrom > 1500
      )
        result.paidFrom = 1500;
      for (const k of ["stars", "stamps"] as const)
        if (!Number.isSafeInteger(result[k]) || result[k] < 0) result[k] = 0;
      if (!Number.isFinite(result.best)) result.best = -1;
      return result;
    }
  } catch {}
  return walk ? walkSave() : fresh();
}
export function install(s: State, i: number, clear: boolean) {
  if (
    !s.adult ||
    !clear ||
    !Number.isInteger(i) ||
    !shops[i] ||
    s.apps.includes(i)
  )
    return false;
  s.apps.push(i);
  if (i === 4) {
    if (s.song < 0) s.song = s.favourite;
    s.playing = true;
  }
  return true;
}
export function uninstall(s: State, i: number) {
  const slot = s.apps.indexOf(i);
  if (!s.adult || slot < 0) return false;
  s.apps.splice(slot, 1);
  if (i === 4) s.playing = false;
  return true;
}

// Opening every store differs from Undo, which can restore a partly empty mall.
export function openHall(s: State) {
  if (!s.adult || s.rental !== -1 || !s.apps.length) return false;
  for (const i of [...s.apps]) uninstall(s, i);
  s.returned = -1;
  s.beforeWave = null;
  return true;
}

// Commit the destination in one write, independently of the travelling lights.
// A reload partway through a wave settles it, with Undo still available.
export function changeHall(s: State, undo: boolean) {
  if (!s.adult || s.rental !== -1) return false;
  if (undo) {
    const old = s.beforeWave;
    if (!old) return false;
    s.apps = old.apps.slice();
    s.returned = old.returned;
    // Only discard the default track added by Music. Keep a new mixtape.
    if (old.song < 0 && s.mix < 0 && s.song === s.favourite) s.song = -1;
    s.playing = old.playing;
    s.beforeWave = null;
  } else {
    if (s.apps.length === shops.length) return false;
    const { apps, playing, song, returned } = s;
    // Replaying the ending after a single return keeps the original undo.
    if (returned < 0 || !s.beforeWave)
      s.beforeWave = { apps: apps.slice(), playing, song, returned };
    for (const {i} of directoryOrder) install(s, i, true);
    s.playing = false;
    s.returned = -1;
  }
  return true;
}
export const done = (s: State) =>
  s.adult ? s.song >= 0 && s.movie >= 0 : s.rental >= 0;

export const balance = (s: State) => 1500 - s.spent - (s.rental < 0 ? 0 : 349);
export function spend(s: State, cents: 25 | 200) {
  if (s.adult) return true;
  if (s.spent + cents > 1151) return false;
  s.spent += cents;
  return true;
}
