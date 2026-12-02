// Drama Queen Houseplant — make.fun entry for @iniwanz.
//
// One line in the voice of a houseplant nobody watered: twelve days of
// drought, reframed as a hostage situation with sunlight — the neglect is
// the complaint, the accusation is the joke. Node 24, standard library
// only; the line is written verbatim to /output/entry.txt and gated
// before and after the write.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The complaint: twelve days without water, the "low maintenance" label
// thrown back, and the hostage situation as the turn at the end.
const ENTRY =
  "Day twelve without water. You call me low maintenance; I call this a hostage situation with sunlight.";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.txt");
const MAX_CHARS = 140;

// The gate the bounty seals: one line, 1-140 characters, real text.
// Characters are counted as code points, the way the sealed scorer
// counts them.
function checkLine(line: string, where: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(
      `${where}: line must be 1-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error(`${where}: line must contain more than whitespace`);
  }
  if (line.includes("\n")) {
    throw new Error(`${where}: line must be a single line`);
  }
  if (line !== line.trim()) {
    throw new Error(`${where}: line must not start or end with whitespace`);
  }
  if (/[^\x00-\x7F]/.test(line)) {
    throw new Error(
      `${where}: line must be plain ASCII, so bytes and characters agree`,
    );
  }
  const lower = line.toLowerCase();
  // The neglect must be unmistakable: the count of dry days and the
  // water itself are the on-subject anchors of the complaint.
  if (!lower.includes("without water")) {
    throw new Error(`${where}: line must name the neglect outright`);
  }
  if (!lower.includes("day twelve")) {
    throw new Error(`${where}: line must keep its count of dry days`);
  }
  // The voice: the plant answers the "low maintenance" label with its
  // own accusation, and the sunlight hostage line is the turn that
  // lands the joke.
  if (!lower.includes("low maintenance")) {
    throw new Error(`${where}: line must keep its low-maintenance answer`);
  }
  if (!lower.includes("hostage situation")) {
    throw new Error(`${where}: line must keep its hostage-situation turn`);
  }
  // Freshness: the judge has read a hundred thirsty-plant lines, so the
  // stock clichés stay out — no begging for water, no desert, no cactus.
  for (const banned of ["thirsty", "dying of thirst", "desert", "cactus", "please water"]) {
    if (lower.includes(banned)) {
      throw new Error(`${where}: line must avoid the stock ${banned} cliché`);
    }
  }
  if (!line.endsWith(".")) {
    throw new Error(`${where}: line must end on its punchline, with a period`);
  }
}

checkLine(ENTRY, "entry");
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

// Gate the bytes that actually landed, so a short or altered write
// can never slip through unnoticed.
const onDisk = readFileSync(OUTPUT_PATH, "utf8");
checkLine(onDisk, "written entry");
if (onDisk !== ENTRY) {
  throw new Error("written entry does not match the complaint line");
}
// Plain ASCII means bytes and characters agree; if they ever drifted,
// the sealed scorer would count something different from what we gated.
if (Buffer.byteLength(onDisk, "utf8") !== [...onDisk].length) {
  throw new Error("written entry: byte length and character count disagree");
}

console.log(`wrote ${OUTPUT_PATH} (${[...ENTRY].length} characters)`);
