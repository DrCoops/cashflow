import { getForecastData } from './state.js';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];

let chartInstance = null;

export function renderForecast() {
  const data = getForecastData(3);
  renderCards(data);
  renderTable(data);
  renderSavings(data);
  renderChart(data);
}

function fmt(n) {
  return (n < 0 ? '-' : '') + '£' + Math.abs(n).toFixed(2);
}

function renderCards(data) {
  const today = new Date();
  const cur = today.getMonth() + 1;
  const curY = today.getFullYear();

  const container = document.getElementById('forecast-cards');
  container.innerHTML = '';
  for (const d of data) {
    const isCurrentMonth = d.month === cur && d.year === curY;
    const card = document.createElement('div');
    card.className = 'forecast-card' + (isCurrentMonth ? ' current' : '');
    card.innerHTML = `
      <div class="fc-month">${MONTHS[d.month-1]} ${d.year}</div>
      <div class="fc-balance ${d.closing < 0 ? 'text-red' : ''}">${fmt(d.closing)}</div>
      <div class="fc-sub">Closing balance</div>
    `;
    container.appendChild(card);
  }
}

function renderTable(data) {
  const tbody = document.getElementById('forecast-tbody');
  tbody.innerHTML = '';
  for (const d of data) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${MONTHS_LONG[d.month-1]}</td>
      <td class="text-green">${fmt(d.totalIn)}</td>
      <td class="text-red">${fmt(d.totalOut)}</td>
      <td class="${d.closing < 0 ? 'text-red' : ''}">${fmt(d.closing)}</td>
    `;
    tbody.appendChild(tr);
  }
}

function renderSavings(data) {
  const total = data.reduce((s, d) => s + d.saving, 0);
  const count = data.filter(d => d.saving > 0).length;
  const avg = count > 0 ? total / count : 0;

  const container = document.getElementById('savings-stats');
  container.innerHTML = `
    <div class="savings-stat">
      <span class="label">Total saved (${data.length} months)</span>
      <span class="value text-blue">${fmt(total)}</span>
    </div>
    <div class="savings-stat">
      <span class="label">Average per month</span>
      <span class="value">${fmt(avg)}</span>
    </div>
    ${data.map(d => `
      <div class="savings-stat">
        <span class="label">${MONTHS_LONG[d.month-1]}</span>
        <span class="value text-blue">${fmt(d.saving)}</span>
      </div>
    `).join('')}
  `;
}

function renderChart(data) {
  const canvas = document.getElementById('forecast-chart');
  if (!canvas) return;

  if (typeof Chart === 'undefined') return;

  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

  // Build daily balance points for 3 months
  const labels = [];
  const values = [];
  const today = new Date();

  for (const d of data) {
    const daysInMonth = new Date(d.year, d.month, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      labels.push(`${day} ${MONTHS[d.month-1]}`);
      // Approximate: opening + proportion
      const portion = (day / daysInMonth);
      const val = d.opening + (d.closing - d.opening) * portion;
      values.push(parseFloat(val.toFixed(2)));
    }
  }

  chartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data: values,
        borderColor: '#185FA5',
        borderWidth: 1.5,
        fill: true,
        backgroundColor: 'rgba(24,95,165,0.07)',
        pointRadius: 0,
        tension: 0.3,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: { legend: { display: false }, tooltip: {
        callbacks: {
          label: ctx => '£' + ctx.parsed.y.toFixed(2)
        }
      }},
      scales: {
        x: { ticks: { maxTicksLimit: 6, font: { size: 11 } }, grid: { display: false } },
        y: { ticks: { font: { size: 11 }, callback: v => '£' + v.toFixed(0) }, grid: { color: 'rgba(0,0,0,0.06)' } }
      }
    }
  });
}
