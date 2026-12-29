import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {parseReadings, toCsv} from '../index.js';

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
  const result = spawnSync(process.execPath, ['bin/labpaste.js'], {input: '1\t2\n3\tbad', encoding: 'utf8'});
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Line 2, column 2/);
});
