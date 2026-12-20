import { experiences, films, shops, tracks } from "./data";

export type Language = "en" | "fr";
export let language: Language = "en";
try {
  if (localStorage.getItem("pinLanguage") === "fr") language = "fr";
} catch {
  // Storage can be unavailable for a standalone file.
}

export function chooseLanguage(next: Language) {
  language = next;
  try {
    localStorage.setItem("pinLanguage", next);
  } catch {
    // Switching still works for this session.
  }
}

export function say(en: string, fr: string) {
  return language === "fr" ? fr : en;
}

export const mallName = () => say("Pine Mall", "Les Galeries du Pin");

export function decimal(value: number, digits = 2) {
  const text = value.toFixed(digits);
  return language === "fr" ? text.replace(".", ",") : text;
}
export function dollars(cents: number) {
  const value = decimal(cents / 100);
  return say("$" + value, value + " $");
}

const appNames = [
  "Plans",
  "Jeux",
  "Appareil photo",
  "Horloge",
  "Musique",
  "Vidéo",
  "Livres",
  "Courriel",
  "Actualités",
  "Uber Eats",
  "App Store",
  "Banque mobile",
  "Amazon",
  "Amazon Fresh",
  "Netflix",
  "SHEIN",
];
const activities = [
  "Préparer un voyage",
  "Jouer à Verglas",
  "Prendre trois photos",
  "Remonter la montre",
  "Essayer le casque",
  "Parcourir les cassettes",
  "Lire un livre",
  "Envoyer une carte postale",
  "Lire le journal du soir",
  "Commander au comptoir",
  "Retourner une boîte",
  "Prendre un numéro",
  "Essayer les chaînes stéréo",
  "Remplir un sac pour le souper",
  "Choisir une place au cinéma",
  "Essayer un manteau",
];
export const appName = (i: number) => say(shops[i].app, appNames[i]);
export const activity = (i: number) => say(experiences[i], activities[i]);

// Stable numeric IDs are shared by the physical shelves, phone and saved games.
export const shopName = (i: number) => say(shops[i].nameEn, shops[i].nameFr);
const englishTracks = ["Pine Street", "Night Taxi", "December in June"];
export const trackNames = () => (language === "fr" ? tracks : englishTracks);
const frenchFilms = [
  "Dernier bus pour Laval",
  "Sous le détroit",
  "Un week-end à deux",
  "Le deuxième négatif",
  "Petite avalanche",
  "Radio Saint-Paul",
  "Un mille de ciel",
  "Un invité à souper",
];
export const filmTitle = (i: number) => say(films[i].title, frenchFilms[i]);

// The insert and the large print reader share the same translated text.
const inserts = [
  [
    "Une répartitrice reçoit un appel d’une ligne abolie il y a neuf hivers. Chaque fois qu’elle répond, l’autobus se rapproche de chez elle d’un arrêt.",
    "Ne lis pas le verso. Je suis sérieux. — M.",
  ],
  [
    "Un sous-marin capte le bulletin météo de demain. En arrière-plan, le cuisinier entend sa fille faire ses gammes.",
    "Retour prévu le 21 déc. — M.",
  ],
  [
    "Deux inconnus ont réservé le même chalet. Pour garder leur dépôt, ils se font passer pour de jeunes mariés. Au déjeuner, on leur demande de signer un testament comme témoins.",
    "Classé deux fois dans les polars judiciaires.",
  ],
  [
    "Une technicienne développe sans cesse des photos de son propre trajet de retour. Vendredi, la femme sur les clichés traverse la rue pour rejoindre la photographe.",
    "Tourné entre quatre et cinq heures.",
  ],
  [
    "Une boule de neige dévale la côte et emporte tout un village. À l’intérieur, la fanfare de l’école refuse de s’arrêter.",
    "Chaque flocon est en papier découpé.",
  ],
  [
    "Pour sauver sa station, un animateur de nuit vend ses disques aux enchères. Une femme les achète tous et lui demande de jouer la face B.",
    "Reste après le silence.",
  ],
  [
    "Un pilote de brousse à la retraite doit livrer un gâteau de noces dans le Nord. À la première escale, il trouve le marié caché sous une bâche.",
    "Le gâteau a sa propre doublure.",
  ],
  [
    "Une minuscule lune tombe dans la soupe lors d’un souper de famille. Au dessert, les marées se retournent contre tante Rita.",
    "Avec la scène de la sauce en 3D.",
  ],
];
export function filmText(i: number) {
  const film = films[i];
  return {
    title: filmTitle(i),
    copy: say(film.copy, inserts[i][0]),
    note: say(film.note, inserts[i][1]),
  };
}
