import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = [
  "/",
  "/manifest.webmanifest",
  "/app-icon-192.png",
  "/app-icon-512.png",
  "/library-updates.json",
];
async function collect(directory) {
  for (const entry of await readdir("dist/" + directory, {
    withFileTypes: true,
  })) {
    const path = directory + "/" + entry.name;
    if (entry.isDirectory()) await collect(path);
    else files.push("/" + path);
  }
}
await collect("assets");
await collect("book-art");
let bytes = 0;
const hash = createHash("sha256");
for (const file of files) {
  const path = file === "/" ? "dist/index.html" : "dist" + file;
  bytes += (await stat(path)).size;
  hash.update(await readFile(path));
}
const version = hash.digest("hex").slice(0, 16);
await writeFile(
  "dist/offline-shell.json",
  JSON.stringify({ version, bytes, files }),
);
const worker = await readFile("public/sw.js", "utf8");
await writeFile("dist/sw.js", worker.replace("__VERSION__", version));
console.log(
  "Offline reader:",
  (bytes / 1024 / 1024).toFixed(2),
  "MB,",
  files.length,
  "resources",
);
