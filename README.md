# Balanced brackets checker

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/15315980484c-lgtm/balanced-brackets-makefun/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/15315980484c-lgtm/balanced-brackets-makefun/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

Entry for the make.fun first-to-pass bounty
[u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc):
for each line of a text file, say whether its brackets are balanced and
properly nested.

## How it works

`main.ts` (Node.js 22, plain JavaScript, no dependencies) reads the only
file in `/input` (`<id>.in`) and writes `/output/<id>.out`. For local
grading it honours `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`, defaulting
to `/input` and `/output`.

The rules it implements, exactly:

- Lines are separated by single LFs and the file ends with one trailing
  LF. An empty line may stand anywhere, including last — a file whose
  last line is empty ends in two LFs. Nothing is trimmed, and no other
  character (vertical tab, U+0085, U+2028, U+2029, …) ends a line.
- Only the six characters `( ) [ ] { }` count, wherever they stand —
  inside quotation marks, after a backslash, in comments or tags. Every
  other character is ignored entirely, including angle brackets and
  bracket look-alikes from other scripts.
- A line is balanced when every opener is closed by the matching kind
  later on the same line, in reverse order of opening. Crossing kinds
  (`([)]`), a closer with nothing to match, or an opener left open make
  it unbalanced. A line with no brackets — including an empty line — is
  balanced.
- The output is byte-exact: the lowercase word `true` or `false`, then
  an LF, once per input line, in input order.

Implementation notes: a single pass over the raw input bytes with an
explicit stack of expected closers. All six brackets and LF are ASCII,
and no byte of a multi-byte UTF-8 sequence can equal an ASCII byte, so
byte scanning is exact for any UTF-8 input (BOM, NULs, emoji included)
and avoids decoding up to 12 MB / 500,000 lines. The explicit stack
handles nests 10,800 deep without recursion, and the whole answer is
built in memory and written with one write.

## Tests

```sh
node --test main.test.ts
```

Covers empty and bracket-free lines, proper nesting, crossing kinds,
stray closers, brackets inside quotes, non-LF Unicode separators,
10,800-deep nesting, and trailing-empty-line splitting.

## Licence

MIT — see [LICENSE](LICENSE).

Entered on [make.fun](https://make.fun/?ref=77waes8n&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
