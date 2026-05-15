const STATE_KEY = 'cashflow_data';

const defaults = {
  anchor: null,
  income: [],
  outgoings: [],
  cashDefault: 30,
  cashOverrides: {},
  savingDefault: 0,
  savingDay: 1,
  savingOverrides: {},
  oneOffs: {}
};

let state = null;

export function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    state = raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
  } catch {
    state = { ...defaults };
  }
  return state;
}

export function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export function getState() { return state; }

export function setAnchor(balance, day, month, year) {
  state.anchor = { balance: parseFloat(balance), day, month, year };
  saveState();
}

export function addIncome(label, amount, day) {
  const id = Date.now() + Math.random();
  state.income.push({ id, label, amount: parseFloat(amount) || 0, day: parseInt(day) || 1 });
  saveState();
}

export function removeIncome(id) {
  state.income = state.income.filter(x => x.id !== id);
  saveState();
}

export function updateIncome(id, label, amount, day) {
  const item = state.income.find(x => x.id === id);
  if (item) { item.label = label; item.amount = parseFloat(amount) || 0; item.day = parseInt(day) || 1; }
  saveState();
}

export function addOutgoing(label, amount, day) {
  const id = Date.now() + Math.random();
  state.outgoings.push({ id, label, amount: parseFloat(amount) || 0, day: parseInt(day) || 1 });
  saveState();
}

export function removeOutgoing(id) {
  state.outgoings = state.outgoings.filter(x => x.id !== id);
  saveState();
}

export function updateOutgoing(id, label, amount, day) {
  const item = state.outgoings.find(x => x.id === id);
  if (item) { item.label = label; item.amount = parseFloat(amount) || 0; item.day = parseInt(day) || 1; }
  saveState();
}

export function setCashDefault(amount) {
  state.cashDefault = parseFloat(amount) || 0;
  saveState();
}

export function setSavingDefault(amount) {
  state.savingDefault = parseFloat(amount) || 0;
  saveState();
}

export function setSavingDay(day) {
  state.savingDay = parseInt(day) || 1;
  saveState();
}

export function setCashOverride(year, month, weekIndex, amount) {
  const key = `${year}-${month}`;
  if (!state.cashOverrides[key]) state.cashOverrides[key] = [null, null, null, null];
  state.cashOverrides[key][weekIndex] = parseFloat(amount) || 0;
  saveState();
}

export function setSavingOverride(year, month, amount) {
  state.savingOverrides[`${year}-${month}`] = parseFloat(amount) || 0;
  saveState();
}

export function addOneOff(year, month, day, label, amount, type) {
  const key = `${year}-${month}`;
  if (!state.oneOffs[key]) state.oneOffs[key] = [];
  const id = Date.now() + Math.random();
  state.oneOffs[key].push({ id, day: parseInt(day), label, amount: parseFloat(amount) || 0, type });
  saveState();
  return id;
}

export function removeOneOff(year, month, id) {
  const key = `${year}-${month}`;
  if (state.oneOffs[key]) {
    state.oneOffs[key] = state.oneOffs[key].filter(x => x.id !== id);
    saveState();
  }
}

export function getCashForWeek(year, month, weekIndex) {
  const key = `${year}-${month}`;
  const ov = state.cashOverrides[key];
  if (ov && ov[weekIndex] !== null && ov[weekIndex] !== undefined) return ov[weekIndex];
  return state.cashDefault;
}

export function getSavingForMonth(year, month) {
  const key = `${year}-${month}`;
  if (state.savingOverrides[key] !== undefined) return state.savingOverrides[key];
  return state.savingDefault;
}

export function getOneOffsForMonth(year, month) {
  return state.oneOffs[`${year}-${month}`] || [];
}

// All transactions for a month as flat array sorted by day
export function getMonthTransactions(year, month) {
  const s = state;
  const txns = [];
  const daysInMonth = new Date(year, month, 0).getDate();

  for (const inc of s.income) {
    txns.push({ day: Math.min(inc.day, daysInMonth), label: inc.label, amount: inc.amount, type: 'in', source: 'income' });
  }

  for (const out of s.outgoings) {
    txns.push({ day: Math.min(out.day, daysInMonth), label: out.label, amount: out.amount, type: 'out', source: 'outgoing' });
  }

  [7, 14, 21, 28].forEach((cashDay, weekIndex) => {
    if (cashDay <= daysInMonth) {
      txns.push({ day: cashDay, label: 'Cash', amount: getCashForWeek(year, month, weekIndex), type: 'out', source: 'cash', weekIndex });
    }
  });

  const savingAmt = getSavingForMonth(year, month);
  if (savingAmt > 0 && s.savingDay) {
    txns.push({ day: Math.min(s.savingDay, daysInMonth), label: 'Saving', amount: savingAmt, type: 'out', source: 'saving' });
  }

  for (const oo of getOneOffsForMonth(year, month)) {
    txns.push({ day: Math.min(oo.day, daysInMonth), label: oo.label, amount: oo.amount, type: oo.type, source: 'oneoff', id: oo.id });
  }

  txns.sort((a, b) => a.day !== b.day ? a.day - b.day : 0);
  return txns;
}

// Compute balance at end of given day (day=0 = before the month starts)
// Starts from anchor and walks forward applying all transactions.
export function computeBalanceAt(year, month, day) {
  if (!state || !state.anchor) return 0;
  const a = state.anchor;
  const anchorMs = new Date(a.year, a.month - 1, a.day).getTime();

  let balance = a.balance;
  let walkYear = a.year;
  let walkMonth = a.month;

  // Walk month by month from anchor month through target month
  while (walkYear < year || (walkYear === year && walkMonth <= month)) {
    const txns = getMonthTransactions(walkYear, walkMonth);
    for (const t of txns) {
      const tMs = new Date(walkYear, walkMonth - 1, t.day).getTime();
      // Skip transactions on or before anchor
      if (tMs <= anchorMs) continue;
      // If in target month and day restriction applies, skip future days
      if (walkYear === year && walkMonth === month) {
        if (day === 0) continue; // computing opening: skip all this month
        if (t.day > day) continue;
      }
      if (t.type === 'in') balance += t.amount;
      else balance -= t.amount;
    }
    walkMonth++;
    if (walkMonth > 12) { walkMonth = 1; walkYear++; }
  }

  return balance;
}

// Build the full ledger for a month view
export function getMonthLedger(year, month) {
  if (!state || !state.anchor) return null;

  const a = state.anchor;
  const anchorMs = new Date(a.year, a.month - 1, a.day).getTime();
  const anchorInThisMonth = a.year === year && a.month === month;

  const txns = getMonthTransactions(year, month);
  const openingBalance = computeBalanceAt(year, month, 0);
  const today = new Date(); today.setHours(0,0,0,0);
  const todayMs = today.getTime();

  const rows = [];
  rows.push({ type: 'opening', label: 'Opening balance', balance: openingBalance });

  let balance = openingBalance;
  let lastDay = null;
  let anchorInserted = !anchorInThisMonth;

  for (const t of txns) {
    const tMs = new Date(year, month - 1, t.day).getTime();

    // Insert anchor row before the first txn on or after anchor day
    if (!anchorInserted && t.day >= a.day) {
      // If no txn was on anchor day yet, place anchor here
      rows.push({
        type: 'anchor',
        day: a.day,
        label: 'Balance set',
        balance: a.balance,
        ditto: lastDay === a.day,
      });
      // Reset running balance to anchor
      balance = a.balance;
      lastDay = a.day;
      anchorInserted = true;
    }

    const isPreAnchor = tMs < anchorMs;
    const isFuture = tMs > todayMs;

    if (t.type === 'in') balance += t.amount;
    else balance -= t.amount;

    rows.push({
      type: 'txn',
      source: t.source,
      day: t.day,
      label: t.label,
      amount: t.amount,
      txnType: t.type,
      balance,
      isPreAnchor,
      isFuture,
      weekIndex: t.weekIndex,
      id: t.id,
      ditto: lastDay === t.day,
    });
    lastDay = t.day;
  }

  // If anchor not yet inserted (anchor day after all txns, or no txns)
  if (!anchorInserted) {
    rows.push({
      type: 'anchor',
      day: a.day,
      label: 'Balance set',
      balance: a.balance,
      ditto: false,
    });
    balance = a.balance;
  }

  rows.push({ type: 'closing', label: 'Closing balance', balance });

  return { rows, openingBalance, closingBalance: balance };
}

export function getForecastData(numMonths = 3) {
  const today = new Date();
  const results = [];
  for (let i = 0; i < numMonths; i++) {
    let m = today.getMonth() + 1 + i;
    let y = today.getFullYear();
    while (m > 12) { m -= 12; y++; }
    const txns = getMonthTransactions(y, m);
    let totalIn = 0, totalOut = 0;
    for (const t of txns) {
      if (t.type === 'in') totalIn += t.amount;
      else totalOut += t.amount;
    }
    const opening = computeBalanceAt(y, m, 0);
    const closing = computeBalanceAt(y, m, new Date(y, m, 0).getDate());
    const saving = getSavingForMonth(y, m);
    results.push({ year: y, month: m, totalIn, totalOut, opening, closing, saving });
  }
  return results;
}
