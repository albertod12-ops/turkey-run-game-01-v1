// Gobble Dash — the hand-in program (Node 22, standard library only).
// It stages the game for the grader: game/ and screenshots/ are copied
// from this repository into the output directory, and dossier.json is
// written there with the kit's vendored library. Run it locally as:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the target instead.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stageDirectory(name) {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) return false;
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  return true;
}

mkdirSync(outDir, { recursive: true });
const stagedGame = stageDirectory('game');
const stagedShots = stageDirectory('screenshots');
if (!stagedGame) throw new Error('game/ is missing from the repository');
if (!stagedShots) throw new Error('screenshots/ is missing from the repository');

// The scorer's caps, from the competition's gate: the dossier text is
// capped at 160 KiB; the rest only refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; game/ over 993 files or
// 48 MiB, or a path over 1000 bytes).
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Gobble Dash staged: game/ + screenshots/ + dossier.json in ${outDir}`);
