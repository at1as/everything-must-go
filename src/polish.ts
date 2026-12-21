import * as T from "three";

// A small mirror camera below the tiles. The ground faces away from it,
// so only the upper scene is reflected. The blur is in screen space with
// a little distortion from the grain of the terrazzo.
export function polish(floor: T.Mesh, renderer: T.WebGLRenderer) {
  const reflection = new T.WebGLRenderTarget(1, 1);
  const mirror = new T.PerspectiveCamera();
  const viewport = new T.Vector2();
  const active = { value: false };
  const mat = floor.material as T.MeshStandardMaterial;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.hasReflection = active;
    shader.uniforms.mall = { value: reflection.texture };
    shader.uniforms.resolution = { value: viewport };
    shader.fragmentShader =
      `
      uniform bool hasReflection;
      uniform sampler2D mall;
      uniform vec2 resolution;
    ` +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      if (hasReflection) {
        vec2 uv = gl_FragCoord.xy / resolution;
        uv.y = 1.0 - uv.y;
        float wear = texture2D(map,vMapUv).g - 0.32;
        uv.y += wear * 0.042;
        vec2 offset = vec2(.0018, .006);
        vec3 sheen = texture2D(mall,uv).rgb * .24;
        for (int k=1; k<=2; k++) {
          float f = float(k);
          vec2 delta = vec2(offset.x, offset.y*f);
          sheen += (texture2D(mall, uv+delta).rgb + texture2D(mall, uv-delta).rgb +
            texture2D(mall, uv+vec2(-delta.x,delta.y)).rgb +
            texture2D(mall, uv+vec2(delta.x,-delta.y)).rgb) * (0.14 - f*.03);
        }
        float gloss = .095 + .22 * pow(1.0 - abs(normalize(vViewPosition).y), 3.);
        outgoingLight = mix(outgoingLight, sheen, gloss);
      }
      #include <opaque_fragment>
    `
      );
  };
  // The floor is static on low quality and in a room, where it's mostly hidden.
  // Reuse the blurred reflection buffer when stationary and throttle updates
  // during smooth motion so Three.js doesn't re-init materials 60 times/sec.
  let lastStatic = "";
  let lastPose = "";
  let lastClock = -Infinity;
  let stale = true;
  return (
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    print?: T.WebGLRenderTarget,
    clock = 0,
    staticKey = "",
    poseKey = "",
    idleDynamic = true
  ) => {
    if (print) viewport.set(print.width, print.height);
    else renderer.getDrawingBufferSize(viewport);
    active.value =
      (!!print || renderer.getPixelRatio() >= 1) && Math.abs(camera.position.x) <= 3.1;
    if (!active.value) {
      stale = true;
      return;
    }
    const scale = Math.min(0.36, 480 / viewport.x);
    const rw = Math.max(1, Math.round(viewport.x * scale));
    const rh = Math.max(1, Math.round(viewport.y * scale));
    const resized = reflection.width !== rw || reflection.height !== rh;
    const mustDraw = !!print || stale || resized || staticKey !== lastStatic;
    const moving = poseKey !== lastPose;
    const elapsed = clock - lastClock;
    if (
      !mustDraw &&
      !(moving && (elapsed >= 0.032 || elapsed < 0)) &&
      !(!moving && idleDynamic && (elapsed >= 0.16 || elapsed < 0))
    ) {
      if (moving) stale = true;
      return;
    }
    if (resized) reflection.setSize(rw, rh);
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.position.copy(camera.position);
    mirror.position.y *= -1;
    mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, "YXZ");
    floor.visible = false;
    renderer.setRenderTarget(reflection);
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    floor.visible = true;
    if (!print) {
      lastStatic = staticKey;
      lastPose = poseKey;
      lastClock = clock;
      stale = false;
    } else {
      stale = true;
    }
  };
}
