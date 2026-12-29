const numeric = /^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:e[+-]?[0-9]+)?$/i;

export class ReadingError extends Error {
  constructor(line, column, message) {
    super(`Line ${line}${column ? `, column ${column}` : ''}: ${message}`);
    this.name = 'ReadingError';
    this.line = line;
    this.column = column;
  }
}

function readRows(text, decimal, preservePrecision) {
  if (decimal !== '.' && decimal !== ',') throw new RangeError('Decimal must be "." or ",".');
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
  const rows = [];
  for (const [index, line] of lines.entries()) {
    const lineNumber = index + 1;
    if (!line.trim() && !line.includes('\t')) continue;
    const cells = line.split('\t');
    if (cells.length !== 2) throw new ReadingError(lineNumber, null, 'expected two tab-separated cells');
    const values = cells.map((raw, column) => {
      const cell = raw.trim();
      const normalized = decimal === ',' ? cell.replace(',', '.') : cell;
      const value = Number(normalized);
      const mantissa = normalized.split(/e/i)[0];
      if ((decimal === ',' && cell.includes('.')) || !numeric.test(normalized) ||
          !Number.isFinite(value) || (value === 0 && /[1-9]/.test(mantissa))) {
        throw new ReadingError(lineNumber, column + 1, 'expected a finite number in the chosen decimal format');
      }
      // Keep the spelling only after the same checks used for numeric readings.
      return preservePrecision ? normalized : value;
    });
    rows.push({line: lineNumber, values});
  }
  if (!rows.length) throw new ReadingError(1, null, 'expected at least one reading');
  return rows;
}

export function parseReadings(text, {decimal = '.'} = {}) {
  return readRows(text, decimal, false);
}

export function toCsv(text, {decimal = '.', preservePrecision = false} = {}) {
  if (typeof preservePrecision !== 'boolean') throw new TypeError('preservePrecision must be a boolean.');
  return readRows(text, decimal, preservePrecision).map(({values}) => values.join(',')).join('\n') + '\n';
}
