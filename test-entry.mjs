// Local test machine for the Joke v3 (Z2) entry.
// Runs main.ts twice into separate dirs and checks determinism, the
// 1-140 character gate, one line, no trailing newline, and byte-equality
// with the FINAL LOCK Z2 text. Also greps main.ts for grader-unsafe
// patterns (cwd writes, argv reads, shell-outs, network, deletions).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAIN = join(HERE, "main.ts");
const EXPECTED = "I fixed a typo in a log message. Three teams got paged.";

const failures = [];
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(name);
}

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

function runMain(outDir) {
  execFileSync("node", [MAIN], {
    cwd: HERE,
    env: { ...process.env, OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
  return readFileSync(join(outDir, "entry.txt"));
}

const outA = join(HERE, ".test-out-a");
const outB = join(HERE, ".test-out-b");
for (const d of [outA, outB]) {
  if (existsSync(d)) rmSync(d, { recursive: true, force: true });
}
const bytesA = runMain(outA);
const bytesB = runMain(outB);
check("run-1 writes entry.txt", existsSync(join(outA, "entry.txt")));
check("run-2 writes entry.txt", existsSync(join(outB, "entry.txt")));
check("byte-identical across 2 runs", bytesA.equals(bytesB));
check("sha256 stable", sha256(bytesA) === sha256(bytesB), sha256(bytesA));

const text = bytesA.toString("utf8");
check("55 chars", [...text].length === 55, `${[...text].length} chars`);
check("55 bytes", bytesA.length === 55, `${bytesA.length} bytes`);
check("one line", text.split("\n").length === 1);
check("no trailing newline", !text.endsWith("\n"));
check("not whitespace only", text.trim().length > 0);
check("ASCII only", [...text].every((c) => c.charCodeAt(0) <= 127));
check("byte-identical to FINAL LOCK Z2", text === EXPECTED);
check(
  "sha256 matches EXPECTED",
  sha256(bytesA) === sha256(Buffer.from(EXPECTED, "utf8")),
);

const src = readFileSync(MAIN, "utf8");
const banned = [
  "process.cwd",
  "__dirname",
  "argv[",
  "rmSync",
  "execSync",
  "execFileSync",
  "spawn",
  "fetch(",
  "http.",
  "https.",
  "OUTPUT_DIR-only",
];
for (const pat of banned) {
  check(`no forbidden pattern ${pat}`, !src.includes(pat));
}
check("writes only via OUTPUT_DIR or /output", src.includes("OUTPUT_DIR"));

for (const d of [outA, outB]) {
  if (existsSync(d)) rmSync(d, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.length} CHECK(S) FAILED: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("\nALL CHECKS PASSED");
