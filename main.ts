// LANTERNFALL hand-in program (Node 22, standard library only).
//
// The game is the static site in game/ beside this file: index.html plus ES modules
// under game/src/, no build step, no network. This program copies game/ and
// screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR, or /output in the
// grader) and writes dossier.json there with the vendored make.fun library, which
// is what the judge reads: the screenshots and an outline of the source.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory itself may be a mount point in the grader, so it is never
// removed; only its previous contents are cleared before copying fresh ones in.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

// Fail loudly here, where the message is readable, rather than inside the dossier
// builder: the entry needs its cover plus two or three more real screenshots.
const shotsHere = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shotsHere.length < 3 || shotsHere.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotsHere.length}: ${shotsHere.join(', ')}`);
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's: dossier text is trimmed to 160 KiB, at most four
// screenshots of 256 KiB each, and game/ stays far under its file/size limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
console.log(
  `LANTERNFALL handed in: game/ + ${shotCount} screenshots copied to ${out}, ` +
  `dossier.json is ${statSync(join(out, 'dossier.json')).size} bytes.`,
);
