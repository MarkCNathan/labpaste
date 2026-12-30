import {parseReadings, toCsv, ReadingError, type Reading, type CsvOptions} from 'labpaste-tsv';

const options: CsvOptions = {decimal: ',', preservePrecision: true};
const readings: Reading[] = parseReadings('1,0\t2,0', {decimal: ','});
const pair: [number, number] = readings[0].values;
const text: string = toCsv('0,00\t2,30', options);
const error = new ReadingError(1, null, 'expected a pair');
const column: 1 | 2 | null = error.column;
// @ts-expect-error The decimal mark is limited to a comma or dot.
toCsv('1\t2', {decimal: ';'});
// @ts-expect-error The numeric API never returns formatted strings.
parseReadings('1\t2', {preservePrecision: true});
// @ts-expect-error Strings are not a supported spelling of a boolean.
toCsv('1\t2', {preservePrecision: 'false'});
