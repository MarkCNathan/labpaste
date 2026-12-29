const numeric = /^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:e[+-]?[0-9]+)?$/i;

export class ReadingError extends Error {
  constructor(line, column, message) {
    super(`Line ${line}${column ? `, column ${column}` : ''}: ${message}`);
    this.name = 'ReadingError';
    this.line = line;
    this.column = column;
  }
}

export function parseReadings(text, {decimal = '.'} = {}) {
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
      return value;
    });
    rows.push({line: lineNumber, values});
  }
  if (!rows.length) throw new ReadingError(1, null, 'expected at least one reading');
  return rows;
}

export function toCsv(text, options) {
  return parseReadings(text, options).map(({values}) => values.join(',')).join('\n') + '\n';
}
