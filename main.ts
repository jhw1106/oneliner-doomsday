// Doomsday prediction entry: holds one original funny doomsday
// prediction and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output).
//
// The line names a specific end-of-the-world day and a short funny
// reason, and the two halves are one idea: leap day — the day that
// only shows up once every four years — finally quits over unpaid
// overtime, and the calendar collapses with it. The competition's
// gate requires entry.txt to be UTF-8 text of 1 to 200 characters,
// a single line, and not only whitespace, so the program checks all
// of that before writing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const prediction =
  "February 29, 2028: leap day finally demands back pay for four years of unpaid overtime, and when the calendar refuses, it clocks out — taking the world with it.";

const MIN_CHARS = 1;
const MAX_CHARS = 200;

function abort(reason: string): never {
  console.error("entry rejected:", reason);
  process.exit(1);
}

function checkPrediction(text: string): { chars: number; bytes: number } {
  if (text.trim() === "") {
    abort("the prediction is blank");
  }
  if (text.includes("\n") || text.includes("\r")) {
    abort("the prediction must be a single line");
  }
  // The judge's first criterion is a committed end-of-the-world date:
  // refuse a line that names no year, so a dateless draft can never
  // reach the judge.
  if (!/\b(19|20)\d{2}\b/.test(text)) {
    abort("the prediction names no year");
  }
  const chars = Array.from(text).length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    abort(`the prediction is ${chars} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`);
  }
  const bytes = Buffer.byteLength(text, "utf8");
  return { chars, bytes };
}

function main(): void {
  const { chars, bytes } = checkPrediction(prediction);

  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const targetPath = join(targetDir, "entry.txt");

  // Write the prediction exactly as it stands — no trailing newline,
  // no extra whitespace — so the file content is the prediction and
  // only the prediction.
  writeFileSync(targetPath, prediction, { encoding: "utf8" });

  // Read the file back and compare byte for byte against the
  // prediction. Doing the comparison on raw buffers catches encoding
  // drift that a decoded string comparison would silently smooth over.
  const onDisk = readFileSync(targetPath);
  const wanted = Buffer.from(prediction, "utf8");
  if (onDisk.length !== wanted.length || !onDisk.equals(wanted)) {
    abort("entry.txt on disk does not match the prediction byte-for-byte");
  }

  console.log(
    `entry.txt written to ${targetDir} (${chars} characters, ${bytes} bytes, verified byte-for-byte)`,
  );
}

main();
