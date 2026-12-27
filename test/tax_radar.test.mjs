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

test('parseCSV: parses RFC-4180 CSV with quotes, commas in quotes, and CRLF', () => {
  const csv = 'Date,Description,Amount\r\n2026-01-15,"Google Ads, Inc.",-150.00\r\n2026-01-16,"Stripe Payout",1200.50\r\n';
  const { headers, rows } = parseCSV(csv);
  assert.equal(headers.length, 3);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].description, 'Google Ads, Inc.');
  assert.equal(rows[0].amount, '-150.00');
  assert.equal(rows[1].description, 'Stripe Payout');
});

test('detectColumnMapping: detects Date, Description, and Debit/Credit columns', () => {
  const headers = ['postingdate', 'merchantpayee', 'debitamount', 'creditamount'];
  const mapping = detectColumnMapping(headers);
  assert.equal(mapping.dateCol, 'postingdate');
  assert.equal(mapping.descCol, 'merchantpayee');
  assert.equal(mapping.debitCol, 'debitamount');
  assert.equal(mapping.creditCol, 'creditamount');
});

test('cleanAmount: parses various currency formats correctly', () => {
  assert.equal(cleanAmount('$1,234.56'), 1234.56);
  assert.equal(cleanAmount('($45.00)'), -45.00);
  assert.equal(cleanAmount('-12.50'), -12.50);
  assert.equal(cleanAmount('500'), 500);
});

test('categorizeTransaction: classifies expenses against IRS Schedule C taxonomy', () => {
  const ads = categorizeTransaction('GOOGLE ADS*1234', -200);
  assert.equal(ads.line, 'Line 8 - Advertising');

  const sw = categorizeTransaction('GITHUB PRO MONTHLY', -21);
  assert.equal(sw.line, 'Line 18 - Office Expense');

  const meal = categorizeTransaction('STARBUCKS COFFEE #44', -8.50);
  assert.equal(meal.line, 'Line 24b - Deductible Meals (50%)');

  const income = categorizeTransaction('CLIENT INVOICE #101', 3500);
  assert.equal(income.type, 'income');
});

test('detectSubscriptionLeaks: identifies recurring charges and annual leakage', () => {
  const txs = [
    { date: '2026-01-01', description: 'Notion Labs Monthly', amount: -20.00 },
    { date: '2026-02-01', description: 'Notion Labs Monthly', amount: -20.00 },
    { date: '2026-03-01', description: 'Notion Labs Monthly', amount: -20.00 },
  ];
  const leaks = detectSubscriptionLeaks(txs);
  assert.equal(leaks.length, 1);
  assert.equal(leaks[0].occurrences, 3);
  assert.equal(leaks[0].annualizedCost, 240);
});

test('processBankCSV: complete end-to-end processing & CPA summary calculation', () => {
  const csv = `Date,Description,Amount
2026-01-10,Client Retainer Invoice,5000.00
2026-01-12,AWS Cloud Hosting,-120.00
2026-01-15,Google Ads Campaign,-300.00
2026-01-20,Delta Airlines Flight,-450.00
2026-02-12,AWS Cloud Hosting,-120.00
`;
  const result = processBankCSV(csv);
  assert.equal(result.summary.totalTransactions, 5);
  assert.equal(result.summary.totalIncome, 5000);
  assert.equal(result.summary.totalExpenses, 990);
  assert.equal(result.summary.netTaxableProfit, 4010);
  assert.ok(result.categoryBreakdown['Line 18 - Office Expense'] >= 240);
  assert.ok(result.categoryBreakdown['Line 8 - Advertising'] >= 300);
  assert.equal(result.subscriptionLeaks.length, 1); // AWS recurring
  assert.equal(result.subscriptionLeaks[0].annualizedCost, 1440);
});
