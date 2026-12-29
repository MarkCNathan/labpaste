# Labpaste

Validate two numeric spreadsheet columns before feeding them to a lab script. Labpaste reads tab-separated clipboard text and writes numeric CSV. It reports the original line and column when a cell is invalid. It runs locally and has no runtime dependencies.

## Run it

Install from [npm](https://www.npmjs.com/package/labpaste-tsv):

```sh
npm install labpaste-tsv
```

Then try a sample:

```sh
printf '1,5\t2,75\n3,5\t7,25\n' | npx --no-install labpaste --decimal ,
```

The output is `1.5,2.75` and `3.5,7.25` on separate lines. You can also pass a TSV filename. Choose a decimal mark for the whole file. Omit headings and thousands separators. Blank lines are skipped, and empty cells fail with a location. Output uses JavaScript numbers, with ordinary floating-point rounding. Samples should be simulated when shared publicly.

## Use it from JavaScript

```js
import { parseReadings } from 'labpaste-tsv';
const rows = parseReadings('1.5\t2.75');
// [{ line: 1, values: [1.5, 2.75] }]
```

Use `toCsv(text, options)` for conversion. A `ReadingError` exposes `line` and `column` (null for whole-row errors). Run `npm test` to check the parser and CLI.

MIT. OpenAI Codex helped implement and test the initial release.
