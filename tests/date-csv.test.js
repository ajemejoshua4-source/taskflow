import assert from 'node:assert/strict';
import test from 'node:test';
import { toCsvCell } from '../src/lib/csv.js';
import { formatLocalDate } from '../src/lib/dates.js';

test('formats a local calendar date without converting it to UTC', () => {
  assert.equal(formatLocalDate(new Date(2026, 11, 24, 12)), '2026-12-24');
});

test('quotes and escapes CSV cells', () => {
  assert.equal(toCsvCell('A "quoted" task'), '"A ""quoted"" task"');
  assert.equal(toCsvCell(''), '""');
});

test('prefixes spreadsheet formula values, including values after whitespace', () => {
  assert.equal(toCsvCell('=1+1'), '"\'=1+1"');
  assert.equal(toCsvCell('\t@SUM(1,1)'), '"\'\t@SUM(1,1)"');
});
