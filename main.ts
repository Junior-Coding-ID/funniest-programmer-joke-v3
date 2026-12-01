// The One-Liner Room: Funniest Programmer Joke — make.fun entry, v3 (Z2).
// A single line of programmer comedy, written to /output/entry.txt.
// The sealed scorer reads that file: UTF-8 text, 1 to 140 characters,
// one line, not whitespace only. Runs on Node 22+; the file is plain
// JavaScript syntax inside a .ts wrapper, so no build step is needed.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// FINAL LOCK Z2 — 55 characters, 55 bytes UTF-8, one line, ASCII.
// Chosen by the parent from three independent AI judges: ChatGPT locked
// K7, Gemini kept M3, and a blind Claude tie-break swept Z2 6-0
// (Z2 6-0, B8 4-2, K7 2-4, M3 0-6). M3 sits at R2 #973/2,472, below
// the top-500 dev board, so it is cut from the final heat; a fresh
// unrated entry goes on instead.
const JOKE =
  "I fixed a typo in a log message. Three teams got paged.";

function resolveOutDir() {
  const fromEnv = process.env.OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.length > 0) {
    return fromEnv;
  }
  return "/output";
}

function checkGate(text) {
  const chars = [...text].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`gate failed: entry is ${chars} characters, need 1-140`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate failed: entry is whitespace only");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate failed: entry must be a single line");
  }
  // One line, not one sentence: this joke is two sentences on one line,
  // which the 1-140 character gate allows.
  if (text.split("\n").length !== 1) {
    throw new Error("gate failed: entry must be exactly one line");
  }
  if (text.endsWith("\n")) {
    throw new Error("gate failed: entry must not end with a newline");
  }
  for (const ch of text) {
    if (ch.charCodeAt(0) > 127) {
      throw new Error("gate failed: entry must be ASCII");
    }
  }
}

function main() {
  checkGate(JOKE);
  const dir = resolveOutDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, JOKE, "utf8");
  const chars = [...JOKE].length;
  const bytes = Buffer.byteLength(JOKE, "utf8");
  console.log(`wrote ${target} (${chars} chars, ${bytes} bytes)`);
}

main();
