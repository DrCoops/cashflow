import { loadState } from './state.js';
import { initMonth, renderMonth } from './month.js';
import { renderForecast } from './forecast.js';
import { renderSetup } from './setup.js';

const views = { month: null, forecast: null, setup: null };

function switchTab(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`view-${name}`).classList.add('active');
  document.querySelector(`.tab-btn[data-tab="${name}"]`).classList.add('active');

  if (name === 'month') renderMonth();
  if (name === 'forecast') renderForecast();
  if (name === 'setup') renderSetup();
}

function init() {
  loadState();
  initMonth();

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  switchTab('month');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
