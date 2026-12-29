export interface ParseOptions {
  /** The decimal mark for both cells in every row. Defaults to a point. */
  decimal?: '.' | ',';
}

export interface CsvOptions extends ParseOptions {
  /** Keep the recorded digits, signs and exponent spelling. Defaults to false. */
  preservePrecision?: boolean;
}

export interface Reading {
  /** One-based physical line in the original text, including blank lines. */
  line: number;
  values: [number, number];
}

export class ReadingError extends Error {
  constructor(line: number, column: 1 | 2 | null, message: string);
  line: number;
  /** One-based cell number, or null for a whole-row error. */
  column: 1 | 2 | null;
}

/** Parse two tab-separated cells per row, skipping blank lines. */
export function parseReadings(text: string, options?: ParseOptions): Reading[];

/** Validate the entire input and return two CSV columns with a final newline. */
export function toCsv(text: string, options?: CsvOptions): string;
