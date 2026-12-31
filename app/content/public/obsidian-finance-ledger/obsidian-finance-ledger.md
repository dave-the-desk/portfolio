## Overview

I built Finance Ledger as a local-first Obsidian plugin for recording day-to-day finances and reviewing a credit-card payoff plan. The SQLite database is the authoritative record; the Finance Dashboard is generated from ledger and planning data. 

I started using Obsidian as my main note taker app, and I got obsessed with tracking and writing down everything. I wanted to apply the same kind of obsessive note taking to my finances, in order to be a little bit more finicially responsable, and to apply data science techniques to my finicial data, in order to hopefully save money where I could. 

## Architecture

![Obsidian Finance Ledger architecture: Obsidian Mobile on iPhone is the only writer. Receipt images are processed locally with bundled Tesseract.js and reviewed before saving. TypeScript services validate and serialize writes to the authoritative SQLite database; the dashboard and analytics are derived views. Mac and desktop Obsidian are read-only.]({{image}} "vfd-diagram")

[Open the accessible SVG architecture diagram](/project-assets/obsidian-finance-ledger/obsidian-finance-ledger-architecture.svg)

### From receipt to ledger

1. A user scans a receipt or enters a transaction manually. Camera images and OCR variants stay temporary; OCR does not save a transaction automatically.
2. The review flow captures transaction details and item quantities and unit prices. The service recalculates line totals before persistence.
3. Domain services validate input and write through a serialized SQLite transaction. Money is stored as integer cents, and dates use the local calendar.
4. The dashboard, recent-transaction views, budget summaries, and payoff forecast read the detailed records. They are derived reports, not alternate financial stores.

### Accounting and safeguards

Expenses, income, and transfers have separate economic meanings. A transfer between accounts, including a credit-card payment, moves money without counting it again as income or spending. Pending card purchases count toward weekly spending and are shown in the balance including pending.

The payoff plan keeps milestone revisions auditable, while account reconciliation records differences without creating an unexplained balancing transaction. The safe-to-pay calculation uses cleared eligible cash and subtracts pending outflows, essential floors, configured near-term obligations, the protected cushion, and unresolved negative checking differences. Estimated interest avoided is unavailable until APR and statement data exist.

### Local operation and device roles

Receipt OCR uses bundled Tesseract.js assets without a remote OCR service. The documented device policy makes Obsidian Mobile on iPhone the sole writer and Mac/desktop a read-only reader. The README describes schema-v1 migration, verified replacement, and recovery handling for the SQLite database.

The repository's manual-device record was implemented **August 13, 2026**. Its listed physical iPhone and Mac scenarios are historical verification results.

## Scope and limits

This is a personal finance ledger and planning tool, not bank synchronization or financial advice. It does not connect to banks or external financial endpoints. Payoff forecasts depend on configured assumptions and recorded activity; the source explicitly withholds interest-savings estimates without APR and statement data. 

Tho, a goal of mine was always to be up-to-date with the bank, so that the user could have all of their data within their obsidian vault, in order to create their own plugins to analyze it, and to alwasy have all of that information available to them. 

## Project origin and source

TypeScript implements the plugin and its embedded SQLite queries. JavaScript provides build and audit tooling, CSS styles the interface, and the checked SQL examples inspect existing views without writes.

### NoProgressForNow