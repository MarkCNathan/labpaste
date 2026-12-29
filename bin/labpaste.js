#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {toCsv} from '../index.js';

try {
  const {values, positionals} = parseArgs({
    allowPositionals: true,
    options: {
      decimal: {type: 'string'},
      'preserve-precision': {type: 'boolean'},
      help: {type: 'boolean', short: 'h'}
    }
  });
  if (values.help) {
    console.log(`Usage: labpaste [--decimal .|,] [--preserve-precision] [readings.tsv]
Reads stdin when no file is supplied. Writes two numeric CSV columns.
Use --preserve-precision to keep digits, signs and exponent notation.`);
  } else {
    if (positionals.length > 1) throw new Error('Provide at most one TSV file.');
    process.stdout.write(toCsv(readFileSync(positionals[0] ?? 0, 'utf8'), {
      decimal: values.decimal,
      preservePrecision: values['preserve-precision']
    }));
  }
} catch (error) {
  console.error(`labpaste: ${error.message}`);
  process.exitCode = 2;
}
