// DealBeacon entry program (Node 22, standard library only).
//
// The site itself is just the static files in app/ next to this file — plain
// HTML, CSS and ES modules with no build step, and the deals live in its own
// data.js, so nothing it shows needs the network. This program is the
// hand-in step: it copies app/ and screenshots/ into the output directory
// and writes dossier.json there, the summary the judge reads (screenshots,
// the first load's files and bytes, and the source), using the vendored
// make.fun library. vendor/makefun-frontend.ts stays exactly as the kit
// shipped it: the scorer requires dossier.json to be byte for byte what
// its own copy of that library writes.
//
// Run it from this directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output; with no
// variable set it writes to /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file lives, and where the hand-in goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json): text_max_bytes is the only
// one that shapes the dossier's bytes; the rest refuse an entry the scorer
// would refuse — more than 4 screenshots, one over 256 KiB, more than 993
// entries or 16 MiB in app/ (app/ counts beside /output's own 1000-entry
// cap, its screenshots/ and dossier.json).
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });

  // The site, as-is.
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

  // Its screenshots, when they exist.
  const shots = join(repoRoot, 'screenshots');
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });

  // The judge's summary of the hand-in.
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, DOSSIER_LIMITS));
}

handIn();
