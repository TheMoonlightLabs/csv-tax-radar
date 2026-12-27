import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCSV,
  detectColumnMapping,
  cleanAmount,
  categorizeTransaction,
  detectSubscriptionLeaks,
  processBankCSV,
} from '../src/tax_radar_engine.mjs';

test('parseCSV edge cases: handles trailing empty fields, multiline and commas', () => {
  const csv = `Date,Description,Amount,Extra\n2026-03-01,"Coffee, Inc",-5.50,\n2026-03-02,"Direct Deposit",1500.00,"Verified"`;
  const { headers, rows } = parseCSV(csv);
  assert.equal(headers.length, 4);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].description, 'Coffee, Inc');
  assert.equal(rows[0].amount, '-5.50');
  assert.equal(rows[0].extra, '');
  assert.equal(rows[1].extra, 'Verified');
});

test('cleanAmount edge cases: whitespace, negative formats, and zero fallbacks', () => {
  assert.equal(cleanAmount('  -$99.95  '), -99.95);
  assert.equal(cleanAmount('(1,250.00)'), -1250);
  assert.equal(cleanAmount(''), 0);
  assert.equal(cleanAmount(undefined), 0);
  assert.equal(cleanAmount('invalid_amount'), 0);
});

test('categorizeTransaction: handles case insensitivity and uncategorized fallbacks', () => {
  const uncategorized = categorizeTransaction('UNKNOWN VENDOR 99823', -75.00);
  assert.equal(uncategorized.line, 'Line 27a - Other Expenses (Uncategorized)');
  assert.equal(uncategorized.deductible, true);

  const metaAds = categorizeTransaction('meta ads payment', -450.00);
  assert.equal(metaAds.line, 'Line 8 - Advertising');
});
