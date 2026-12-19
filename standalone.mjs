import { readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

// Vite produces one self-contained module. Inline it so file:// works offline.
const root = process.argv[2] || "dist";
const output = process.argv[3] || join(root, "Everything-Must-Go.html");
const read = (file) => readFileSync(join(root, file), "utf8");
const source = read("index.html");
const moduleTag = /<script type="module"[^>]*?src="([^"]+)"[^>]*><\/script>/;
const styleTag = /<link rel="stylesheet"[^>]*?href="([^"]+)"[^>]*>/g;
const match = source.match(moduleTag);
assert(match, "Could not locate the Vite module");
const js = read(match[1]);
assert(!/<\/script/i.test(js));
const bundle = source
  .replace(/<meta charset="utf-8" *\/?>/, "")
  .replace(moduleTag, () => [
    '<meta charset="utf-8">',
    "<!--", read("THREE-LICENSE.txt"), "-->",
    '<script type="module">', js, "</script>"
  ].join("\n"))
  .replace(styleTag, (_, file) => "<style>" + read(file) + "</style>");
assert(!bundle.includes('src="./assets/') && !bundle.includes('href="./assets/'));
writeFileSync(output, bundle);
console.log("Wrote", output, statSync(output).size, "bytes");
