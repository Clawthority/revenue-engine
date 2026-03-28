# 💰 Revenue Engine

Payment tracking, product management, and money flow for all Clawthority products.

## What It Does

- **Track revenue** — All income across all products
- **Track expenses** — All costs
- **Product management** — Status, pricing, readiness
- **Payment integration** — Lemon Squeezy (pending setup)
- **Readiness gates** — Products can't be sold until they pass criteria

## Key Files

| File | Purpose |
|------|---------|
| revenue.js | Transaction ledger and reporting |
| products.json | All products with status and criteria |
| LEMON-SQUEEZY-SETUP.md | How to set up payment processing |
| READINESS.md | Product readiness checklist |

## Current Status

| Metric | Value |
|--------|-------|
| Products | 8 |
| In Development | 4 |
| In Beta | 3 |
| Active (Personal) | 1 |
| Ready to Sell | 0 |
| Revenue | $0.00 |

## Usage

```bash
# Record income
node revenue.js add-income 50 "Scam Academy" "First subscription" "lemon-squeezy"

# Record expense
node revenue.js add-expense 10 "General" "Domain renewal" "manual"

# View report
node revenue.js report | node format.js

# List products
node revenue.js products | node format.js
```

## License

MIT
