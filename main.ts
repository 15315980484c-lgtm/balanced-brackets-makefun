// Balanced brackets checker — make.fun first-to-pass entry.
//
// Reads the only file in the input directory (<id>.in) and writes
// /output/<id>.out (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the
// directories for local grading; they default to /input and /output).
//
// Rules, exactly as briefed:
// - Lines are separated by single LFs and the file ends with one trailing
//   LF. An empty line may stand anywhere; a file whose last line is empty
//   ends in two LFs. Nothing is trimmed.
// - Only the six characters ( ) [ ] { } count, wherever they stand
//   (inside quotes, after a backslash, anywhere). All other characters —
//   including other Unicode separators such as U+2028 — are ignored.
// - A line is balanced when every opener is closed by the matching kind
//   later on the same line, in reverse order of opening. A line with no
//   brackets (including an empty line) is balanced.
// - Output is byte-exact: "true\n" or "false\n" per input line, in order.
//
// Implementation: one pass over the raw bytes with an explicit stack.
// All six brackets and LF are ASCII, and no byte of a multi-byte UTF-8
// sequence can equal an ASCII byte, so scanning bytes is exact for any
// UTF-8 input (BOM, NULs, emoji, look-alike brackets included). The
// explicit stack handles nests 10,800 deep (and far deeper) without
// recursion. Output is accumulated in one array and written once.

import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const LF = 10;
const OPEN_PAREN = 40; // (
const CLOSE_PAREN = 41; // )
const OPEN_BRACKET = 91; // [
const CLOSE_BRACKET = 93; // ]
const OPEN_BRACE = 123; // {
const CLOSE_BRACE = 125; // }

/**
 * Solve a whole input buffer, returning the exact output text:
 * one "true\n" / "false\n" per LF-terminated line.
 *
 * A trailing LF ends the last line and starts no further line, so
 * "a\n" is one line and "a\n\n" is two lines, the second empty.
 * An empty buffer yields no lines (the brief always ends with an LF,
 * so this only matters defensively). If a final line somehow lacks its
 * LF, it is still answered rather than dropped.
 */
export function solveBuffer(buf) {
  const out = [];
  // Stack of expected closers for the brackets currently open.
  const stack = [];
  let bad = false; // current line already known unbalanced
  let lineHasBytes = false; // any byte seen since the last LF

  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === LF) {
      out.push(!bad && stack.length === 0 ? "true\n" : "false\n");
      stack.length = 0;
      bad = false;
      lineHasBytes = false;
      continue;
    }
    lineHasBytes = true;
    if (bad) continue; // verdict settled; just scan to the LF
    if (b === OPEN_PAREN) stack.push(CLOSE_PAREN);
    else if (b === OPEN_BRACKET) stack.push(CLOSE_BRACKET);
    else if (b === OPEN_BRACE) stack.push(CLOSE_BRACE);
    else if (b === CLOSE_PAREN || b === CLOSE_BRACKET || b === CLOSE_BRACE) {
      if (stack.length === 0 || stack.pop() !== b) bad = true;
    }
    // Every other byte is ignored entirely.
  }

  if (lineHasBytes) {
    // Defensive: a last line without its trailing LF still gets a verdict.
    out.push(!bad && stack.length === 0 ? "true\n" : "false\n");
  }
  return out.join("");
}

/** Convenience wrapper used by the tests: solve a string as UTF-8. */
export function solveText(text) {
  return solveBuffer(Buffer.from(text, "utf8"));
}

/** Whether a single line (no LF) is balanced. Used by the tests. */
export function isBalanced(line) {
  return solveText(line + "\n") === "true\n";
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const entries = readdirSync(inputDir);
  const inputName = entries.find((name) => name.endsWith(".in")) || entries[0];
  if (!inputName) throw new Error(`no input file in ${inputDir}`);
  const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;

  const buf = readFileSync(join(inputDir, inputName));
  const answer = solveBuffer(buf);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, `${id}.out`), answer);
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) main();
