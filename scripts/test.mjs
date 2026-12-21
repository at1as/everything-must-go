import { spawn } from "node:child_process";
import { once } from "node:events";
import { pathToFileURL } from "node:url";
import { build, preview } from "vite";

const offline = process.argv.includes("--offline");
const suites = offline
  ? ["friday", "hall", "wave"]
  : ["refresh", "walk", "story", "language", "friday", "hall", "wave", "analytics"];

let server;
let url = offline
  ? pathToFileURL("dist/Everything-Must-Go.html").href
  : process.env.TEST_URL;

try {
  if (!url) {
    // Keep the player's preview and any exported standalone file intact.
    const options = { build: { outDir: "review/build" } };
    await build(options);
    server = await preview({
      ...options,
      preview: { host: "127.0.0.1", port: 4174, strictPort: false },
    });
    url = server.resolvedUrls.local[0];
  }
  for (const suite of suites) {
    console.log("\nRunning", suite);
    const child = spawn(process.execPath, ["tests/" + suite + "-test.mjs"], {
      env: { ...process.env, TEST_URL: url },
      stdio: "inherit",
    });
    const [code, signal] = await once(child, "exit");
    if (code !== 0) throw new Error(suite + " failed (" + (signal || code) + ")");
  }
} finally {
  await server?.close();
}
