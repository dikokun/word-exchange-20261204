// WORD EXCHANGE — entrypoint. Copies the static game and its screenshots
// to /output and writes the dossier the kit's builder produces. Only
// text_max_bytes shapes the dossier bytes; the other caps only refuse.
import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const dossier = await buildDossier(root, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});

await mkdir(out, { recursive: true });
await cp(join(root, "game"), join(out, "game"), { recursive: true });
await cp(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
await writeFile(join(out, "dossier.json"), JSON.stringify(dossier));
console.log("handed in");
