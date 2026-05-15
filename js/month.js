import { getState, getMonthLedger, setCashOverride, setSavingOverride, addOneOff, removeOneOff } from './state.js';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

let curYear, curMonth;

export function initMonth() {
  const now = new Date();
  curYear = now.getFullYear();
  curMonth = now.getMonth() + 1;
  bindNav();
  bindSheet();
}

function bindNav() {
  document.getElementById('prev-month').addEventListener('click', () => {
    curMonth--;
    if (curMonth < 1) { curMonth = 12; curYear--; }
    renderMonth();
  });
  document.getElementById('next-month').addEventListener('click', () => {
    curMonth++;
    if (curMonth > 12) { curMonth = 1; curYear++; }
    renderMonth();
  });
  document.getElementById('open-add-sheet').addEventListener('click', openSheet);
}

function bindSheet() {
  const overlay = document.getElementById('add-sheet-overlay');
  overlay.addEventListener('click', e => { if (e.target === overlay) closeSheet(); });
  document.getElementById('sheet-cancel').addEventListener('click', closeSheet);
  document.getElementById('sheet-save').addEventListener('click', saveOneOff);
}

function openSheet() {
  document.getElementById('add-sheet-overlay').classList.add('open');
  document.getElementById('sheet-day').value = new Date().getDate();
  document.getElementById('sheet-label').value = '';
  document.getElementById('sheet-amount').value = '';
}

function closeSheet() {
  document.getElementById('add-sheet-overlay').classList.remove('open');
}

function saveOneOff() {
  const type = document.querySelector('input[name="sheet-type"]:checked').value;
  const day = parseInt(document.getElementById('sheet-day').value);
  const label = document.getElementById('sheet-label').value.trim();
  const amount = parseFloat(document.getElementById('sheet-amount').value);
  if (!label || isNaN(amount) || isNaN(day)) return;
  addOneOff(curYear, curMonth, day, label, amount, type);
  closeSheet();
  renderMonth();
}

export function renderMonth() {
  const state = getState();
  document.getElementById('month-title').textContent = `${MONTHS[curMonth-1]} ${curYear}`;

  const container = document.getElementById('month-content');

  // Onboarding
  if (!state.anchor) {
    container.innerHTML = `<div id="onboarding-card">
      <h2>What's your bank balance right now?</h2>
      <p>Enter your current balance to start tracking your cashflow.</p>
      <div class="balance-input-row">
        <input type="number" id="anchor-input" placeholder="0.00" step="0.01" inputmode="decimal">
        <button class="btn-primary" id="set-anchor-btn">Set balance</button>
      </div>
    </div>`;
    document.getElementById('set-anchor-btn').addEventListener('click', () => {
      const val = parseFloat(document.getElementById('anchor-input').value);
      if (isNaN(val)) return;
      const now = new Date();
      import('./state.js').then(m => {
        m.setAnchor(val, now.getDate(), now.getMonth() + 1, now.getFullYear());
        renderMonth();
      });
    });
    return;
  }

  container.innerHTML = '';
  renderLedger(container, state);
}

function fmt(n) {
  if (n === null || n === undefined) return '';
  return '£' + Math.abs(n).toFixed(2);
}

function fmtBal(n) {
  if (n === null || n === undefined) return '';
  return (n < 0 ? '-' : '') + '£' + Math.abs(n).toFixed(2);
}

function renderLedger(container, state) {
  const ledger = getMonthLedger(curYear, curMonth);
  if (!ledger) return;

  const { rows } = ledger;
  const today = new Date();
  today.setHours(0,0,0,0);

  const wrap = document.createElement('div');
  wrap.className = 'ledger-wrap';

  const table = document.createElement('table');
  table.className = 'ledger-table';
  table.innerHTML = `<thead><tr>
    <th class="col-day">Day</th>
    <th class="col-detail">Detail</th>
    <th class="col-in">In</th>
    <th class="col-out">Out</th>
    <th class="col-bal">Balance</th>
  </tr></thead>`;

  const tbody = document.createElement('tbody');

  for (const row of rows) {
    const tr = document.createElement('tr');

    if (row.type === 'opening') {
      tr.className = 'row-opening';
      tr.innerHTML = `<td class="col-day"></td>
        <td class="col-detail">${row.label}</td>
        <td class="col-in"></td><td class="col-out"></td>
        <td class="col-bal ${row.balance < 0 ? 'neg-bal' : ''}">${fmtBal(row.balance)}</td>`;
    } else if (row.type === 'closing') {
      tr.className = 'row-closing';
      tr.innerHTML = `<td class="col-day"></td>
        <td class="col-detail">${row.label}</td>
        <td class="col-in"></td><td class="col-out"></td>
        <td class="col-bal ${row.balance < 0 ? 'neg-bal' : ''}">${fmtBal(row.balance)}</td>`;
    } else if (row.type === 'anchor') {
      tr.className = 'row-anchor';
      tr.innerHTML = `<td class="col-day">${row.ditto ? '″' : row.day}</td>
        <td class="col-detail">Balance set ✓</td>
        <td class="col-in"></td><td class="col-out"></td>
        <td class="col-bal">${fmtBal(row.balance)}</td>`;
    } else {
      // txn row
      const classes = ['row-txn'];
      if (row.isPreAnchor) classes.push('row-pre-anchor');
      if (row.isFuture) classes.push('row-future');
      if (row.source === 'cash') classes.push('row-cash');
      if (row.source === 'saving') classes.push('row-saving');
      if (row.source === 'oneoff') classes.push('row-oneoff');
      tr.className = classes.join(' ');

      const dayCell = `<td class="col-day">${row.ditto ? '″' : row.day}</td>`;
      const balCell = row.isPreAnchor
        ? `<td class="col-bal"></td>`
        : `<td class="col-bal ${row.balance < 0 ? 'neg-bal' : ''}">${fmtBal(row.balance)}</td>`;

      let detailCell = '';
      let inCell = `<td class="col-in">${row.txnType === 'in' ? fmt(row.amount) : ''}</td>`;
      let outCell = `<td class="col-out"></td>`;

      if (row.source === 'cash') {
        // Editable cash slot
        detailCell = `<td class="col-detail">Cash</td>`;
        outCell = `<td class="col-out"><input class="editable-amount" type="number" value="${row.amount.toFixed(2)}" data-week="${row.weekIndex}" data-source="cash"></td>`;
      } else if (row.source === 'saving') {
        detailCell = `<td class="col-detail"><span class="text-blue">Saving</span></td>`;
        outCell = `<td class="col-out"><input class="editable-amount saving-editable" type="number" value="${row.amount.toFixed(2)}" data-source="saving"></td>`;
      } else if (row.source === 'oneoff') {
        const prefix = `<span class="oneoff-prefix">✎</span> `;
        detailCell = `<td class="col-detail"><span class="label-with-delete">${prefix}${escHtml(row.label)}<button class="delete-btn" data-id="${row.id}" data-source="oneoff">×</button></span></td>`;
        if (row.txnType === 'out') {
          outCell = `<td class="col-out">${fmt(row.amount)}</td>`;
        }
      } else {
        detailCell = `<td class="col-detail">${escHtml(row.label)}</td>`;
        if (row.txnType === 'out') {
          outCell = `<td class="col-out">${fmt(row.amount)}</td>`;
        }
      }

      tr.innerHTML = dayCell + detailCell + inCell + outCell + balCell;
    }

    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  wrap.appendChild(table);
  container.appendChild(wrap);

  // Bind editable inputs
  wrap.querySelectorAll('.editable-amount[data-source="cash"]').forEach(inp => {
    inp.addEventListener('change', () => {
      const weekIndex = parseInt(inp.dataset.week);
      setCashOverride(curYear, curMonth, weekIndex, inp.value);
      renderMonth();
    });
  });

  wrap.querySelectorAll('.editable-amount[data-source="saving"]').forEach(inp => {
    inp.addEventListener('change', () => {
      setSavingOverride(curYear, curMonth, inp.value);
      renderMonth();
    });
  });

  wrap.querySelectorAll('.delete-btn[data-source="oneoff"]').forEach(btn => {
    btn.addEventListener('click', () => {
      removeOneOff(curYear, curMonth, parseFloat(btn.dataset.id));
      renderMonth();
    });
  });
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
