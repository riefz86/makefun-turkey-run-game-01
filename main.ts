// Gobble Run — the hand-in program (Node 22, standard library only).
//
// It takes this repository's game/ (the turkey escape game: plain static
// files, no build step, no network) and screenshots/ (renders of the
// game itself) and lays them out under /output, then writes
// /output/dossier.json with the vendored make.fun library — the summary
// the judge reads. Run it twice and the bytes come out identical.
//
// The grader runs this program as an unprivileged user over an output
// directory it does not own, so the program must never remove /output
// itself: it only clears the entries inside it, each on a best-effort
// basis, and it leaves everything it writes readable by every user, so
// the collector that gathers the outputs afterwards can read them.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps mirror the gate's own limits, so an entry this program
// accepts is one the gate accepts: the dossier text stays under
// 160 KiB, at most 4 screenshots of at most 256 KiB each, game/ under
// 993 files and 48 MiB, every game/ path under 1000 bytes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Clear only the entries inside a directory, never the directory
// itself. Each entry goes on a best-effort basis: one the program
// cannot remove (a file owned by another user, say) stays in place,
// and the copy below simply overwrites the files it owns. A stale
// entry must never fail the whole hand-in.
function clearOutputEntries(dir) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return; // Nothing there yet; the caller creates it.
  }
  for (const name of names) {
    try {
      rmSync(join(dir, name), { recursive: true, force: true });
    } catch {
      // Best effort only — see above.
    }
  }
}

// Make the output directory and empty it, without ever removing the
// directory itself: the grader owns /output and runs this program as
// a user who may not delete it, so rmdir on it fails with EPERM.
function prepareOutputDir(dir) {
  mkdirSync(dir, { recursive: true });
  let stat;
  try {
    stat = lstatSync(dir);
  } catch {
    throw new Error(`${dir}: cannot be created`);
  }
  if (!stat.isDirectory()) {
    throw new Error(`${dir}: exists and is not a directory`);
  }
  clearOutputEntries(dir);
}

// Leave every output readable by every user: the outputs are
// collected afterwards by another user than the one this program runs
// as, so a file only its owner may read would come back as unreadable.
// Directories end up traversable (0755), files readable (0644).
function makeOutputsReadable(dir) {
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const path = join(current, entry.name);
      try {
        if (entry.isDirectory()) {
          chmodSync(path, 0o755);
          stack.push(path);
        } else if (entry.isFile()) {
          chmodSync(path, 0o644);
        }
      } catch {
        // Best effort only — see clearOutputEntries.
      }
    }
  }
  try {
    chmodSync(dir, 0o755);
  } catch {
    // Best effort only.
  }
}

prepareOutputDir(outDir);

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outDir, DOSSIER_CAPS);
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Prove the dossier is the one the library writes from these very
// files: rebuild it from the finished output and refuse to hand in a
// mismatch, so a stale or half-written file can never reach the gate.
const rebuilt = buildDossier(outDir, DOSSIER_CAPS);
if (!Buffer.from(dossier).equals(Buffer.from(rebuilt))) {
  throw new Error('dossier.json does not match a fresh buildDossier of the output');
}

makeOutputsReadable(outDir);
