// Vibe Check — make.fun entry (program/v1, Node >= 22.18).
//
// The whole program does one thing: it writes a single funny, specific
// sentence naming the vibe this codebase gives off, to entry.txt.
//
// The sentence is a constant, checked before it is written: exactly one
// line, one sentence, 1-199 characters, not only whitespace. The output
// directory comes from MAKEFUN_OUTPUT_DIR when set, and defaults to
// /output. Only the output *file* is ever chmodded (0644); the output
// directory itself is never chmodded and never removed.

import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve repository files from this module's own URL, never from a
// relative path that depends on the caller's working directory.
// import.meta.url points at this file, so one dirname is the repo root.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const entrypointPath = join(repoRoot, "main.ts");
if (!existsSync(entrypointPath)) {
  throw new Error(`entrypoint not found next to this module: ${entrypointPath}`);
}

const LINE =
  "My codebase gives off a single main.ts whose entire job is writing one line to a file, and it still needed a README, a LICENSE, and a pep talk to do it.";

function validate(line) {
  if (typeof line !== "string" || line.length < 1 || line.length > 199) {
    throw new Error(`entry must be 1-199 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // One sentence: a single terminal full stop, and no ". " break inside.
  // (The "." inside "main.ts" is not a sentence break: it is followed
  // by a letter, not a space, so it never matches ". ".)
  if (!line.endsWith(".") || line.slice(0, -1).includes(". ")) {
    throw new Error("entry must be exactly one sentence");
  }
}

function main() {
  validate(LINE);

  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  // Create the directory if missing; never chmod or remove the directory.
  mkdirSync(outDir, { recursive: true });

  const outFile = join(outDir, "entry.txt");
  // No trailing newline: the file holds exactly the 152-character line.
  writeFileSync(outFile, LINE, "utf8");
  chmodSync(outFile, 0o644);

  // Read back and confirm the bytes on disk are exactly what we wrote.
  const written = readFileSync(outFile, "utf8");
  if (written !== LINE) {
    throw new Error("read-back mismatch: entry.txt does not match the entry");
  }
  console.log(`wrote ${written.length} characters to ${outFile}`);
}

main();
