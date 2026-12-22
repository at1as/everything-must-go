import { WebGLRenderer } from "three";

export function createRenderer() {
  try {
    return new WebGLRenderer({
      canvas: document.querySelector("canvas")!,
      antialias: true,
    });
  } catch (error) {
    // There is no playable scene without WebGL. Keep the real error for
    // diagnostics and give the player a way out of the loading screen.
    document.getElementById("opening")!.dataset.problem = "graphics";
    throw error;
  }
}
