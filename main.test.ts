// Tests for the balanced brackets checker. Run: node --test main.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { isBalanced, solveText } from "./main.ts";

test("empty line and no-bracket lines are balanced", () => {
  assert.equal(isBalanced(""), true);
  assert.equal(isBalanced("   "), true);
  assert.equal(isBalanced("hello, world!"), true);
  assert.equal(isBalanced("<angle> brackets do not count"), true);
});

test("proper nesting of all three kinds", () => {
  assert.equal(isBalanced("()"), true);
  assert.equal(isBalanced("([])"), true);
  assert.equal(isBalanced("([{}])"), true);
  assert.equal(isBalanced("{[()()]}"), true);
  assert.equal(isBalanced("a(b[c{d}e]f)g"), true);
});

test("crossing kinds are unbalanced", () => {
  assert.equal(isBalanced("([)]"), false);
  assert.equal(isBalanced("[(])"), false);
  assert.equal(isBalanced("{[}]"), false);
});

test("closers without openers and unclosed openers", () => {
  assert.equal(isBalanced(")("), false);
  assert.equal(isBalanced(")"), false);
  assert.equal(isBalanced("("), false);
  assert.equal(isBalanced("(()"), false);
  assert.equal(isBalanced("())"), false);
  assert.equal(isBalanced("] ["), false);
});

test("brackets inside quotes still count", () => {
  assert.equal(isBalanced('"( "'), false); // the ( inside quotes is open
  assert.equal(isBalanced('"()"'), true);
  assert.equal(isBalanced("'['"), false);
  assert.equal(isBalanced("\\("), false); // backslash escapes nothing
  assert.equal(isBalanced("// ) comment"), false);
});

test("other unicode separators do not split lines", () => {
  // U+2028 / U+2029 / U+0085 are ordinary characters inside a line.
  assert.equal(solveText("(\u2028)\n"), "true\n");
  assert.equal(solveText("(\u2029\n"), "false\n");
  assert.equal(solveText("\u0085\n"), "true\n");
  assert.equal(solveText("\ufeff()\n"), "true\n"); // BOM ignored
});

test("deep nesting, 10800 levels, iterative stack", () => {
  const depth = 10800;
  const kinds = ["(", "[", "{"];
  const closers = { "(": ")", "[": "]", "{": "}" };
  let open = "";
  for (let i = 0; i < depth; i++) open += kinds[i % 3];
  let close = "";
  for (let i = depth - 1; i >= 0; i--) close += closers[kinds[i % 3]];
  assert.equal(isBalanced(open + close), true);
  // One wrong closer at the deepest point spoils the whole line.
  assert.equal(isBalanced(open + ")" + close.slice(1)), false);
  // Long runs of openers alone / closers alone.
  assert.equal(isBalanced("(".repeat(40000)), false);
  assert.equal(isBalanced(")".repeat(40000)), false);
});

test("line splitting: trailing LF and empty lines", () => {
  assert.equal(solveText("()\n"), "true\n"); // one line
  assert.equal(solveText("\n"), "true\n"); // one empty line
  assert.equal(solveText("()\n\n"), "true\ntrue\n"); // second line empty
  assert.equal(solveText("\n\n\n"), "true\ntrue\ntrue\n"); // only empty lines
  assert.equal(solveText("\n()\n"), "true\ntrue\n"); // empty first line
  assert.equal(solveText("(\n)\n"), "false\nfalse\n"); // no carry-over
  assert.equal(solveText(""), ""); // defensive: no bytes, no lines
});

test("exhaustive short strings match a reference checker", () => {
  // Independent reference: repeatedly delete adjacent matching pairs.
  const reference = (s) => {
    let prev;
    do {
      prev = s;
      s = s.replace(/\(\)|\[\]|\{\}/g, "");
    } while (s !== prev);
    return s === "";
  };
  const chars = "()[]{}";
  const walk = (prefix, left) => {
    assert.equal(isBalanced(prefix), reference(prefix), JSON.stringify(prefix));
    if (left === 0) return;
    for (const c of chars) walk(prefix + c, left - 1);
  };
  walk("", 6); // every string of 0..6 brackets
});

test("many lines stay in order", () => {
  const input = "()\n([)]\n\ntext\n{\n}\n";
  assert.equal(solveText(input), "true\nfalse\ntrue\ntrue\nfalse\nfalse\n");
});

test("500000 short lines, many empty", () => {
  const block = "()\n\n([)]\nplain\n"; // true, true, false, true
  const input = block.repeat(125000);
  const expected = "true\ntrue\nfalse\ntrue\n".repeat(125000);
  assert.equal(solveText(input), expected);
});
