import { WebGLRenderer } from "three";
import { language, say } from "./language";

export function createRenderer() {
  try {
    return new WebGLRenderer({
      canvas: document.querySelector("canvas")!,
      antialias: true,
    });
  } catch (error) {
    // There is no playable scene without WebGL. Keep the real error for
    // diagnostics and give the player a way out of the loading screen.
    const opening = document.getElementById("opening")!;
    opening.lang = language;
    opening.querySelector("strong")!.textContent = say(
      "Everything Must Go", "Tout doit disparaître"
    );
    opening.querySelector("p")!.textContent = say(
      "This browser couldn’t start WebGL 2 to draw the mall. Try enabling graphics acceleration or opening the game in another browser.",
      "Ce navigateur n’a pas pu démarrer WebGL 2 pour afficher les Galeries. Essaie d’activer l’accélération graphique ou d’ouvrir le jeu dans un autre navigateur."
    );
    const retry = document.createElement("button");
    retry.textContent = say("Try again", "Réessayer");
    retry.onclick = () => location.reload();
    opening.querySelector("p")!.after(retry);
    throw error;
  }
}
