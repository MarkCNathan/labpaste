# Labpaste

Validate two numeric spreadsheet columns before feeding them to a lab script. Labpaste reads tab-separated clipboard text and writes numeric CSV. It reports the original line and column when a cell is invalid. It runs locally and has no runtime dependencies.

## Run it

Use Node.js 20 or newer. For basic conversion, install from [npm](https://www.npmjs.com/package/labpaste-tsv).

```sh
npm install labpaste-tsv
```

Try this simulated sample.

```sh
printf '1,5\t2,75\n3,5\t7,25\n' | npx --no-install labpaste --decimal ,
```

The output is `1.5,2.75` and `3.5,7.25` on separate lines. You can also pass a TSV filename. Choose a decimal mark for the whole file. Omit headings and thousands separators. Blank lines are skipped. If any row fails validation, the CLI prints a location on stderr, exits with status 2 and writes no CSV. Use simulated samples when sharing publicly.

## Keep the recorded precision

By default, Labpaste converts each cell to a JavaScript number. That drops trailing zeros and can round long integers. The `--preserve-precision` option requires **0.2.0 or newer**. To install the exact tested [0.2.0 release](https://github.com/MarkCNathan/labpaste/releases/tag/v0.2.0), use the following command.

```sh
npm install https://github.com/MarkCNathan/labpaste/releases/download/v0.2.0/labpaste-tsv-0.2.0.tgz
```

Alternatively, download the archive first and run `npm install ./labpaste-tsv-0.2.0.tgz` in the same directory. Try this conversion after installing.

```sh
printf '1,2300\t-0,00\n2,000E-05\t9007199254740993\n' | npx --no-install labpaste --decimal , --preserve-precision
```

The resulting CSV keeps the recorded zeros, exponent and full integer.

```csv
1.2300,-0.00
2.000E-05,9007199254740993
```

Labpaste trims each cell and changes decimal commas to dots. It keeps the digits, signs and exponent notation from the input. Both modes reject numbers that overflow to infinity or underflow from a nonzero value to zero. A spreadsheet may round the result again when it opens the CSV.

## Use it from JavaScript

Using the precision option from JavaScript requires 0.2.0 or newer.

```js
import { parseReadings, toCsv } from 'labpaste-tsv';
const rows = parseReadings('1.5\t2.75');
// [{ line: 1, values: [1.5, 2.75] }]

const csv = toCsv('1,500\t2,750', {decimal: ',', preservePrecision: true});
// "1.500,2.750\n"
```

`parseReadings` always returns numeric values. `preservePrecision` applies only to `toCsv`.

For a bad cell, catch `ReadingError` and use the one-based `line` and `column` properties to highlight the input. A blank line counts toward the line number. A row with too few or too many cells has a `null` column.

[Trialspread](https://github.com/MarkCNathan/trialspread/blob/main/stats.js) shows how to use Labpaste to validate numeric pairs in a browser notebook while retaining the original decimal text for calculations.

## Contributing

Run `npm test` to check the parser and CLI. No installation step is needed. On Linux or macOS, `sh checks/package.sh` packs a local archive and installs it offline in a temporary directory to test the actual command and module. Add `--types` to check the public declarations with TypeScript 5.9.3. npm may fetch that compiler for the optional check.

For a format report, include the spreadsheet app, chosen decimal mark, a small simulated example with its tabs intact, and the output you expected. Please leave out real lab records.

MIT. Developed and tested with OpenAI Codex assistance.
