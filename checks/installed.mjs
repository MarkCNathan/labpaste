// Run from a temporary project so imports and the executable come from the tarball.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {parseReadings, ReadingError, toCsv} from 'labpaste-tsv';

const input = '\uFEFF1,2300\t-0,00\r\n\r\n2,000E-05\t9007199254740993\r\n';
const expected = '1.2300,-0.00\n2.000E-05,9007199254740993\n';
const decimal = ',';
assert.equal(toCsv(input, {decimal, preservePrecision:true}), expected);
assert.deepEqual(parseReadings(input, {decimal}).map(row => row.line), [1, 3]);

function convert(input) {
  return spawnSync('./node_modules/.bin/labpaste', ['--decimal', decimal, '--preserve-precision'],
    {encoding:'utf8', input});
}
const ok = convert(input);
assert.equal(ok.status, 0, String(ok.error ?? ok.stderr));
assert.equal(ok.stdout, expected);
assert.equal(ok.stderr, '');

const invalid = input + '4\tbad';
assert.throws(() => parseReadings(invalid, {decimal}),
  e => e instanceof ReadingError && e.line === 4 && e.column === 2);
const rejected = convert(invalid);
assert.equal(rejected.status, 2);
assert.equal(rejected.stdout, '');
assert.match(rejected.stderr, /Line 4, column 2/);
console.log('The installed module and CLI agree on precision, blank lines and errors.');
