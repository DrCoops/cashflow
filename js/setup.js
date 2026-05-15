import {
  getState, setAnchor, addIncome, removeIncome, updateIncome,
  addOutgoing, removeOutgoing, updateOutgoing,
  setCashDefault, setSavingDefault, setSavingDay
} from './state.js';

export function renderSetup() {
  renderAnchorSection();
  renderIncomeSection();
  renderOutgoingsSection();
  renderDefaultsSection();
}

function renderAnchorSection() {
  const state = getState();
  const sec = document.getElementById('anchor-section');
  if (!state.anchor) {
    sec.innerHTML = `
      <div class="setup-section-header"><h3>Current Balance</h3></div>
      <div class="update-anchor-row">
        <input type="number" id="anchor-val-input" placeholder="Enter current balance" inputmode="decimal" step="0.01">
        <button class="btn-primary" id="anchor-set-btn">Set</button>
      </div>`;
  } else {
    const a = state.anchor;
    const dateStr = `${a.day}/${a.month}/${a.year}`;
    sec.innerHTML = `
      <div class="setup-section-header"><h3>Current Balance</h3></div>
      <div class="anchor-display">
        <div class="anchor-balance">£${a.balance.toFixed(2)}</div>
        <div>Set on ${dateStr}</div>
      </div>
      <div class="update-anchor-row">
        <input type="number" id="anchor-val-input" placeholder="Update balance" inputmode="decimal" step="0.01">
        <button class="btn-primary" id="anchor-set-btn">Update</button>
      </div>`;
  }
  document.getElementById('anchor-set-btn').addEventListener('click', () => {
    const val = parseFloat(document.getElementById('anchor-val-input').value);
    if (isNaN(val)) return;
    const now = new Date();
    setAnchor(val, now.getDate(), now.getMonth() + 1, now.getFullYear());
    renderAnchorSection();
  });
}

function renderIncomeSection() {
  const state = getState();
  const sec = document.getElementById('income-section');
  const rows = state.income.map(inc => incomeRow(inc)).join('');
  sec.innerHTML = `
    <div class="setup-section-header"><h3>Regular Income</h3></div>
    ${rows}
    <button class="btn-add-row" id="add-income-btn">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add income
    </button>`;

  sec.querySelectorAll('.setup-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      removeIncome(parseFloat(btn.dataset.id));
      renderIncomeSection();
    });
  });

  sec.querySelectorAll('.income-row input').forEach(inp => {
    inp.addEventListener('change', () => {
      const row = inp.closest('.income-row');
      const id = parseFloat(row.dataset.id);
      const label = row.querySelector('.label-input').value;
      const amount = row.querySelector('.amount-input').value;
      const day = row.querySelector('.day-input').value;
      updateIncome(id, label, amount, day);
    });
  });

  document.getElementById('add-income-btn').addEventListener('click', () => {
    addIncome('', 0, 1);
    renderIncomeSection();
  });
}

function incomeRow(inc) {
  return `<div class="setup-row income-row" data-id="${inc.id}">
    <input class="label-input" type="text" value="${escHtml(inc.label)}" placeholder="Name">
    <input class="amount-input" type="number" value="${inc.amount}" placeholder="£" inputmode="decimal" step="0.01">
    <input class="day-input" type="number" value="${inc.day}" min="1" max="31" placeholder="Day">
    <button class="setup-remove" data-id="${inc.id}">×</button>
  </div>`;
}

function renderOutgoingsSection() {
  const state = getState();
  const sec = document.getElementById('outgoings-section');
  const rows = state.outgoings.map(out => outgoingRow(out)).join('');
  sec.innerHTML = `
    <div class="setup-section-header"><h3>Regular Outgoings</h3></div>
    ${rows}
    <button class="btn-add-row" id="add-outgoing-btn">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add outgoing
    </button>`;

  sec.querySelectorAll('.setup-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      removeOutgoing(parseFloat(btn.dataset.id));
      renderOutgoingsSection();
    });
  });

  sec.querySelectorAll('.outgoing-row input').forEach(inp => {
    inp.addEventListener('change', () => {
      const row = inp.closest('.outgoing-row');
      const id = parseFloat(row.dataset.id);
      const label = row.querySelector('.label-input').value;
      const amount = row.querySelector('.amount-input').value;
      const day = row.querySelector('.day-input').value;
      updateOutgoing(id, label, amount, day);
    });
  });

  document.getElementById('add-outgoing-btn').addEventListener('click', () => {
    addOutgoing('', 0, 1);
    renderOutgoingsSection();
  });
}

function outgoingRow(out) {
  return `<div class="setup-row outgoing-row" data-id="${out.id}">
    <input class="label-input" type="text" value="${escHtml(out.label)}" placeholder="Name">
    <input class="amount-input" type="number" value="${out.amount}" placeholder="£" inputmode="decimal" step="0.01">
    <input class="day-input" type="number" value="${out.day}" min="1" max="31" placeholder="Day">
    <button class="setup-remove" data-id="${out.id}">×</button>
  </div>`;
}

function renderDefaultsSection() {
  const state = getState();
  const sec = document.getElementById('defaults-section');
  sec.innerHTML = `
    <div class="setup-section-header"><h3>Spending Defaults</h3></div>
    <div class="setup-inline-row">
      <label>Weekly cash spend</label>
      <input type="number" id="cash-default-input" value="${state.cashDefault}" inputmode="decimal" step="0.01">
    </div>
    <div class="setup-inline-row">
      <label>Monthly saving</label>
      <input type="number" id="saving-default-input" value="${state.savingDefault}" inputmode="decimal" step="0.01">
    </div>
    <div class="setup-inline-row">
      <label>Saving day of month</label>
      <input type="number" id="saving-day-input" value="${state.savingDay}" min="1" max="31">
    </div>`;

  document.getElementById('cash-default-input').addEventListener('change', e => setCashDefault(e.target.value));
  document.getElementById('saving-default-input').addEventListener('change', e => setSavingDefault(e.target.value));
  document.getElementById('saving-day-input').addEventListener('change', e => setSavingDay(e.target.value));
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
