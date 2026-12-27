#!/usr/bin/env node
import fs from 'node:fs';
import { processBankCSV } from './tax_radar_engine.mjs';

const filePath = process.argv[2];

if (!filePath || filePath === '--help' || filePath === '-h') {
  console.log('Usage: node cli.mjs <bank_transactions.csv> [--json]');
  console.log('100% Client-Side Zero-Upload IRS Schedule C Categorizer & Subscription Leak Detector.');
  process.exit(0);
}

try {
  const content = fs.readFileSync(filePath, 'utf8');
  const result = processBankCSV(content);

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('\n======================================================');
    console.log('  CSV TAX RADAR — 100% OFFLINE SCHEDULE C AUDITOR');
    console.log('======================================================\n');
    console.log(`Transactions Processed: ${result.summary.totalTransactions}`);
    console.log(`Gross Income:           $${result.summary.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
    console.log(`Total Deductible Exp:   $${result.summary.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
    console.log(`Net Taxable Profit:     $${result.summary.netTaxableProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
    console.log(`Annual Subscription Leak: $${result.summary.totalSubscriptionLeakAnnualized.toLocaleString(undefined, { minimumFractionDigits: 2 })}\n`);

    console.log('--- IRS SCHEDULE C BREAKDOWN ---');
    for (const [line, amt] of Object.entries(result.categoryBreakdown)) {
      console.log(`${line.padEnd(45)}: $${amt.toFixed(2)}`);
    }

    if (result.subscriptionLeaks.length > 0) {
      console.log('\n--- DETECTED RECURRING SUBSCRIPTIONS ---');
      for (const sub of result.subscriptionLeaks) {
        console.log(`- ${sub.merchant.toUpperCase()} (${sub.occurrences}x): ~$${sub.monthlyAmount.toFixed(2)}/mo -> Annual Cost: $${sub.annualCost || sub.annualizedCost}`);
      }
    }
    console.log('\n[Zero network requests made. Your financial data stayed 100% local.]\n');
  }
} catch (err) {
  console.error('Error processing CSV:', err.message);
  process.exit(1);
}
