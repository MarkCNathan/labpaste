import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseReadings, ReadingError, toCsv} from '../index.js';

function runCli(input, ...args) {
  const bin = fileURLToPath(new URL('../bin/labpaste.js', import.meta.url));
  return spawnSync(process.execPath, [bin, ...args], {input, encoding: 'utf8'});
}

test('preserves source lines with BOM, CRLF and blank rows', () => {
  assert.deepEqual(parseReadings('\uFEFF1\t2\r\n\r\n3\t4'), [
    {line: 1, values: [1, 2]}, {line: 3, values: [3, 4]}
  ]);
});
test('supports explicit decimal commas and scientific notation', () => {
  assert.equal(toCsv('1,5\t-2,5e1', {decimal: ','}), '1.5,-25\n');
  assert.throws(() => toCsv('1.5\t2', {decimal: ','}), /Line 1, column 1/);
});
test('rejects empty cells, malformed numbers, overflow and underflow', () => {
  for (const bad of ['', '0x10', '1e999', '1e-999', '=2+3', '1,000']) {
    assert.throws(() => parseReadings(`1\t2\n\n3\t${bad}`), /Line 3, column 2/);
  }
  assert.throws(() => parseReadings('\t'), /Line 1, column 1/);
  assert.throws(() => parseReadings('1\t2\t3'), /two tab-separated/);
  assert.throws(() => parseReadings('\n'), /at least one/);
});
test('CLI writes no partial CSV when a later row fails', () => {
  const result = runCli('1\t2\n3\tbad');
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Line 2, column 2/);
});

test('CSV defaults to JavaScript numbers and preserves measurement text on request', () => {
  const tsv = '1.2300\t9007199254740993\n-0.00\t+2.000E-05';
  assert.equal(toCsv(tsv), '1.23,9007199254740992\n0,0.00002\n');
  assert.equal(toCsv(tsv, {preservePrecision: true}), '1.2300,9007199254740993\n-0.00,+2.000E-05\n');
  assert.throws(() => toCsv(tsv, {preservePrecision: 'false'}), TypeError);
  assert.deepEqual(parseReadings(tsv), [
    {line: 1, values: [1.23, 9007199254740992]},
    {line: 2, values: [-0, 0.00002]}
  ]);
});

test('precision mode normalizes only whitespace, rows and the decimal mark', () => {
  const tsv = '\uFEFF 001,50 \t -,000 \r\n\r\n,1250\t5,0e+03\r';
  const options = {decimal: ',', preservePrecision: true};
  const expected = '001.50,-.000\n.1250,5.0e+03\n';
  assert.equal(toCsv(tsv, options), expected);
  const result = runCli(tsv, '--decimal', ',', '--preserve-precision');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, expected);
  assert.equal(result.stderr, '');
});

test('precision mode still rejects invalid cells with their original line and column', () => {
  for (const bad of ['', '1,25', '=2+3', '+2+3', '1e999', '1e-999', 'NaN', 'Infinity']) {
    assert.throws(() => toCsv(`1\t2\n\n3\t${bad}`, {preservePrecision: true}),
      {name: ReadingError.name, line: 3, column: 2});
  }
  const result = runCli('1,0\t2,0\r\n\r\n3.0\t4,0', '--decimal', ',', '--preserve-precision');
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Line 3, column 1/);
});
