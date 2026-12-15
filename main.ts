// main.ts — THE DOUBLE ATLAS hand-in (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file (resolved from
// import.meta.url, never the CWD) to MAKEFUN_OUTPUT_DIR or /output, then
// writes dossier.json there with the vendored make.fun library.
// It never writes next to itself and never touches the network.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

for (const required of ['game', 'screenshots']) {
  if (!existsSync(join(here, required))) {
    console.error(`main.ts: ${required}/ is missing beside main.ts; nothing handed in`);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(out, caps);
  const DOSSIER_LIMIT = 1.5 * 1024 * 1024;
  if (dossier.length > DOSSIER_LIMIT) {
    console.error(`main.ts: dossier.json would be ${dossier.length} bytes, over the 1.5 MiB (${DOSSIER_LIMIT}) limit; trim game source or screenshots`);
    process.exit(1);
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: handed in game/ + screenshots/ + dossier.json (${dossier.length} of ${DOSSIER_LIMIT} bytes) to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
