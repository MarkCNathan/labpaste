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

The output is `1.5,2.75` and `3.5,7.25` on separate lines. You can also pass a TSV filename. Choose a decimal mark for the whole file. Omit headings and thousands separators. Blank lines are skipped. If any row fails validation, the CLI prints a location on stderr, exits with status 2 and writes no CSV. Use simulated samples when sharing publicly.

## Keep the recorded precision

By default, Labpaste converts each cell to a JavaScript number. That drops trailing zeros and can round long numbers. Use `--preserve-precision` when the recorded digits matter. This option requires 0.2.0 or later. To try it from this checkout, run

```sh
printf '1,2300\t-0,00\n2,000E-05\t9007199254740993\n' | node bin/labpaste.js --decimal , --preserve-precision
```

```csv
1.2300,-0.00
2.000E-05,9007199254740993
```

Labpaste trims each cell and changes decimal commas to dots. It keeps the digits, signs and exponent notation from the input. Both modes reject numbers that overflow to infinity or underflow from a nonzero value to zero. A spreadsheet may round the result again when it opens the CSV.

## Use it from JavaScript

```js
import { parseReadings, toCsv } from 'labpaste-tsv';
const rows = parseReadings('1.5\t2.75');
// [{ line: 1, values: [1.5, 2.75] }]

const csv = toCsv('1,500\t2,750', {decimal: ',', preservePrecision: true});
// "1.500,2.750\n"
```

`parseReadings` always returns numeric values. `preservePrecision` applies only to `toCsv`. Version 0.2.0 includes TypeScript declarations.

For a bad cell, catch `ReadingError` and use the one-based `line` and `column` properties to highlight the input. A blank line counts toward the line number. A row with too few or too many cells has a `null` column.

## Contributing

Use Node.js 20 or later and run `npm test` to check the parser and CLI. No installation step is needed. For a format report, include the spreadsheet app, chosen decimal mark, a small simulated example with its tabs intact, and the output you expected. Please leave out real lab records.

MIT. OpenAI Codex helped implement and test the initial release.
