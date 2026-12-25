import { copyFile, mkdir, readdir, realpath, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./worker.mjs";

// Keep the reviewed Wrangler entrypoint, but publish no Next handlers or UI assets.
const root = await realpath(fileURLToPath(new URL("..", import.meta.url)));
const output = join(root, ".open-next");
const assets = join(output, "assets");
for (const folder of [output, assets]) {
  await mkdir(folder, { recursive: true });
  if (await realpath(folder) !== folder) throw new Error("Unexpected linked build directory.");
}
const previous = await readdir(output, { withFileTypes: true });
if (previous.some((file) => file.name === "worker.js" && !file.isFile())) {
  throw new Error("Unexpected linked Worker output.");
}
const entries = await readdir(assets, { withFileTypes: true });
if (entries.some((file) => !file.isFile() || file.name !== "robots.txt")) {
  throw new Error("Stale OpenNext assets detected. Build the retirement Worker from a clean checkout.");
}
const robots = worker.fetch(new Request("https://app.chemvault.science/robots.txt"));
await writeFile(join(assets, "robots.txt"), await robots.text());
await copyFile(new URL("worker.mjs", import.meta.url), join(output, "worker.js"));
console.log("Built the ChemVault Extract retirement Worker and robots.txt.");
