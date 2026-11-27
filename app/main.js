// DealBeacon router + filter state.
// Hash routes:
//   #/                  the deal list, with search and filters
//   #/deal/<id>         one deal, with its evidence and the signal explainer
//   #/category/<name>   the list pre-filtered to one category
//
// The list keeps its filter state in memory while you browse. Typing in the
// search box only swaps the stats bar and the results, so the box never
// loses focus mid-word. window.__shotReady is false while a page renders
// and true once it is on screen, so a screenshot script knows when to shoot.

import { deals } from './data.js';
import { detailPage, filterDeals, listPage, missingPage, resultsHtml, statsBar } from './views.js';

const app = document.getElementById('app');

// One filter state for the whole session; the category route writes into it.
const state = { q: '', category: 'All', store: 'All', minDisc: 0, sort: 'pct' };

function refreshResults() {
  const shown = filterDeals(deals, state);
  const stats = document.getElementById('stats');
  const count = document.getElementById('result-count');
  const results = document.getElementById('results');
  if (!stats || !results) return;
  const heading = document.querySelector('main h1');
  if (heading) heading.textContent = state.category !== 'All' ? `${state.category} deals` : 'Black Friday deals';
  stats.innerHTML = statsBar(shown);
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  results.innerHTML = resultsHtml(shown);
  document.querySelectorAll('#chips .chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.category === (state.category || 'All'));
  });
}

function wireListControls() {
  const search = document.getElementById('search');
  if (search) search.addEventListener('input', () => { state.q = search.value; refreshResults(); });
  document.querySelectorAll('#chips .chip').forEach((chip) => {
    chip.addEventListener('click', () => { state.category = chip.dataset.category; refreshResults(); });
  });
  const store = document.getElementById('store-filter');
  if (store) store.addEventListener('change', () => { state.store = store.value; refreshResults(); });
  const disc = document.getElementById('discount-filter');
  if (disc) disc.addEventListener('change', () => { state.minDisc = Number(disc.value); refreshResults(); });
  const sort = document.getElementById('sort');
  if (sort) sort.addEventListener('change', () => { state.sort = sort.value; refreshResults(); });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?#]+)$/);
  const catMatch = hash.match(/^#\/category\/([^/?#]+)$/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = found ? `${found.title} | DealBeacon` : 'Deal not found | DealBeacon';
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    if (catMatch) {
      const name = decodeURIComponent(catMatch[1]);
      state.category = deals.some((d) => d.category === name) ? name : 'All';
    } else {
      state.category = 'All';
    }
    document.title = state.category !== 'All'
      ? `${state.category} deals | DealBeacon`
      : 'DealBeacon — Black Friday Deal Finder';
    app.innerHTML = listPage(deals, state);
    wireListControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
