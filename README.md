# Finance Calendar

Simple browser-based calendar app for tracking income and expenses.

## Features

- Monthly calendar with per-day income and expense totals
- Multi-view mode: `Finance`, `Calendar`, `Monthly`, `Weekly`, `Credit Cards`, and `Overview`
- Monthly overview tab with month totals, day rollup, and category splits
- Weekly breakdown tab with per-week totals, daily rollup, and category splits
- Credit card planner tab with balance/APR/payment tracking and payoff estimates
- Optional weekly remainder sweep rule: auto-send a chosen % of weekly remainder to one card and project it monthly until payoff
- Credit card balances in the credit view are projected month-by-month using base + extra + sweep payments
- Credit card cycle math uses a billing window of the 13th through the next 12th
- `Overview` tab for full-year totals, monthly rollup, and category breakdowns
- Add, edit, and delete transactions
- Recurring transactions: `One-time`, `Weekly`, or `Monthly`
- Expense entries can be linked to a credit card as additional payment for payoff planning
- Expanded built-in category suggestions for income and expenses
- Weekly remainder sweeps are shown as generated week-end expenses in the Finance calendar
- Monthly summary for income, expenses, and net balance
- Shared dataset loaded from `finance-calendar-2026-03-08-3.json`
- JSON export/import for backup and restore
- Responsive layout for desktop and mobile

## Run

Serve the project so the app can fetch `finance-calendar-2026-03-08-3.json`.

For a local server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Shared JSON Workflow

This app loads all finance data from `finance-calendar-2026-03-08-3.json` on startup.

To publish updates for everyone:

1. Make your changes in the app.
2. Click `Export` to download the latest data JSON.
3. Replace `finance-calendar-2026-03-08-3.json` in this repo with that exported file.
4. Commit and push.

All visitors will see the updated shared data after redeploy/cache refresh.
