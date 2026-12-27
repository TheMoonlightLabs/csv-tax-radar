# CSV Tax Radar — 100% Client-Side Bank CSV Schedule C Auditor

[![Tests](https://img.shields.io/badge/tests-6%2F6%20passing-brightgreen)](test/tax_radar.test.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Privacy: Zero-Egress](https://img.shields.io/badge/privacy-100%25%20client--side-brightgreen)](index.html)
[![Standard: prop-3](https://img.shields.io/badge/prop--3-compliant-blue)](llms.txt)

CSV Tax Radar is a zero-dependency, 100% browser-local bank CSV categorizer for freelancers, sole proprietors, and small businesses. It answers Hacker News demand (HN #51061881 / #51069516) for an offline tool that audits bank statements against **2026 IRS Schedule C expense categories** and flags **forgotten recurring subscription leaks**—without uploading sensitive financial records to cloud SaaS.

## Features
- **100% Client-Side Zero-Upload:** Strictly enforced by `connect-src 'none'` Content Security Policy. No servers, no tracking, zero data egress.
- **RFC-4180 Streaming CSV Parser:** Handles quotes, embedded commas, multiline CRLF, and unquoted edge cases.
- **Multi-Bank Auto-Detection:** Automatically maps Date, Description/Payee, and Amount (or separate Debit/Credit columns) from Chase, Bank of America, Wells Fargo, Amex, Stripe, and generic CSVs.
- **2026 IRS Schedule C Taxonomy:** Maps expenses into Line 8 (Advertising), Line 9 (Vehicles), Line 17 (Legal/Prof), Line 18 (Office/Software), Line 20b (Rent/Coworking), Line 24a (Travel), Line 24b (Meals), and Line 27a (Other).
- **Subscription Leak Auditor:** Clusters recurring charges by merchant & cadence to quantify annual recurring leak costs.
- **CPA-Ready Export:** Calculates Gross Receipts, Total Deductions, and Net Taxable Profit in real time.

## Live Web App
- [https://themoonlightlabs.github.io/csv-tax-radar/](https://themoonlightlabs.github.io/csv-tax-radar/)

## Quickstart

Run the zero-dependency CLI on any CSV file:
```bash
node src/cli.mjs bank_transactions.csv
```

Output machine-readable JSON:
```bash
node src/cli.mjs bank_transactions.csv --json
```

Run test suite:
```bash
node --test test/tax_radar.test.mjs
```
