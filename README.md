# Cashflow

A mobile-first personal finance web app that shows your running bank balance over time — so you can see exactly when you'll run low.

## Live app

**https://drcoops.github.io/cashflow/**

---

## Install to your phone

### iOS (Safari)
1. Open the app link in **Safari** (not Chrome)
2. Tap the **Share** button (box with arrow)
3. Scroll down and tap **"Add to Home Screen"**
4. Tap **Add** — the Cashflow icon appears on your home screen

### Android (Chrome)
1. Open the app link in **Chrome**
2. Tap the **three-dot menu** (⋮)
3. Tap **"Add to Home screen"** or **"Install app"**
4. Tap **Add** to confirm

Once installed, the app works fully offline.

---

## How it works

### The anchor system

Cashflow is built around an **anchor** — your real bank balance on a specific date.

- On first use, enter your current balance. This becomes the anchor point.
- All future calculations start from this anchor and apply your regular transactions forward.
- The anchor row is highlighted in the ledger so you can always see where real data ends and forecasting begins.
- Rows **before** the anchor are shown faded (they've already happened — no balance shown).
- Rows **after** the anchor show a calculated running balance.

**Update your anchor anytime** in the Setup tab whenever you check your real bank balance. The more often you update it, the more accurate the forecast.

### Regular transactions

Set up your regular monthly income and outgoings in Setup:
- **Income**: salary, benefits, rental income etc. (day of month + amount)
- **Outgoings**: rent, subscriptions, bills etc. (day of month + amount)

### Cash spending

Four weekly cash slots appear automatically on days 7, 14, 21, and 28 of each month. They default to your cash default amount but you can edit each one inline by tapping the amount in the ledger.

### Saving

Set a default monthly saving amount and the day it goes out. You can override the amount for any specific month by editing it inline in the ledger.

### One-off transactions

Tap the **+** button in the top-right of the Month view to add a one-off income or outgoing for any day. These appear with a ✎ prefix and a × delete button.

---

## The ledger explained

| Column | Meaning |
|--------|---------|
| Day | Day of month (″ = same day as above) |
| Detail | Description of the transaction |
| In | Money coming in (green) |
| Out | Money going out (red) |
| Balance | Running balance after this transaction |

- **Highlighted row**: your anchor (real balance)
- **Faded rows above anchor**: transactions already happened, no balance shown
- **Dimmed rows**: future transactions (after today)
- **Red amounts**: cash withdrawals (editable)
- **Blue amounts**: saving transfers (editable)
- **Shaded rows with ✎**: one-off transactions (deleteable)

---

## Forecast

The Forecast tab shows:
- 3-month closing balance cards
- Monthly breakdown (total in, total out, closing balance)
- Cumulative savings stats
- Running balance chart across 3 months

All figures are calculated forward from your anchor date.

---

## Data & privacy

All data is stored locally on your device using `localStorage`. Nothing is sent to any server. There are no accounts, no sign-in, no tracking.

To clear all data, clear your browser's site data for this page.
