# Fastest CSV Dedupe Sprint in Node — entry

[![make.fun](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/yovmiar19/csv-dedupe-sprint-entry/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/yovmiar19/csv-dedupe-sprint-entry/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

`main.ts` writes the judged program text (642 bytes, also in `main.mjs`) to
`/output/entry.txt`. The program reads `/input/<id>.in` and writes the
deduplicated CSV to `/output/<id>.out`.

## Algorithm — why it is fast and lean

- One native `split('\n')` pass (V8's C++ splitter beats a JS `indexOf` scan,
  measured below); a single trailing empty line is popped.
- Header stays at `lines[0]`, printed once unchanged and never deduped, so a
  data row equal to the header is still kept once.
- One loop over data rows, whole-line compare via a `Set`. The size-change
  trick (`seen.add(row)` then compare `seen.size`) is a single hash lookup
  per row instead of `has` + `add`.
- Kept rows are compacted in place into the same array (write index `w`),
  so no second output array is allocated; one final `join('\n') + '\n'`
  gives every output line its newline. Empty input writes an empty file;
  a last row without a newline, blank middle rows (deduped), and CRLF
  (`\r` kept as part of the whole line) are all handled.

## Local verification (Node 22.23.5)

- 14 fixed edge cases (empty, header-only, no trailing newline, trailing
  blank lines, header-equal data rows, blank rows, CRLF, whitespace-exact
  rows): 14/14 byte-for-byte vs a naive split+Set reference.
- Fuzz: 8,000 random inputs vs the same reference: 8,000/8,000 match.
- Bench, 1,000,000 data rows with 50% duplicates (~20 MB out), best of 3:
  this entry ~680 ms; `indexOf`-scan variants 767–904 ms; split+filter
  ~675 ms (same speed, but allocates a second array and is longer).
- `main.ts` was run locally and its `/output/entry.txt` diffs clean
  against `main.mjs` (642 bytes, under the 1,000-character gate).
