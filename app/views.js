// DealBeacon views: every page is built from the deal data in data.js.
// All values are escaped before they reach the page. Money is shown rounded
// to the cent for display only; the data itself is never rewritten here.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const checkedAt = (iso) => {
  const t = new Date(iso);
  const day = t.getUTCDate();
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][t.getUTCMonth()];
  const hh = String(t.getUTCHours()).padStart(2, '0');
  const mm = String(t.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon} ${t.getUTCFullYear()}, ${hh}:${mm} UTC`;
};

const SIGNAL_CLASS = { 'NEW LOW': 'badge-new', 'STRONG DEAL': 'badge-strong', 'ROUTINE SALE': 'badge-routine' };

export function badge(d) {
  return `<span class="badge ${SIGNAL_CLASS[d.signal] || 'badge-routine'}">${escape(d.signal)}</span>`;
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

// Shared filtering + sorting, used by the list page and by the tests.
export function filterDeals(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category && state.category !== 'All' && d.category !== state.category) return false;
    if (state.store && state.store !== 'All' && d.store !== state.store) return false;
    if (state.minDisc && percentOff(d) < state.minDisc) return false;
    return true;
  });
  const by = state.sort || 'pct';
  const sorts = {
    pct: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return [...out].sort(sorts[by] || sorts.pct);
}

export function statsOf(shown) {
  const count = shown.length;
  const stores = new Set(shown.map((d) => d.store)).size;
  const avg = count === 0 ? 0 : Math.round(shown.reduce((s, d) => s + percentOff(d), 0) / count);
  const biggest = count === 0 ? 0 : Math.max(...shown.map((d) => saved(d)));
  return { count, stores, avg, biggest };
}

export function statsBar(shown) {
  const s = statsOf(shown);
  return `<section class="stats" aria-label="Deal statistics">
  <div class="stat"><span class="num" id="stat-count">${s.count}</span><span class="lbl">deals shown</span></div>
  <div class="stat"><span class="num">${s.stores}</span><span class="lbl">stores</span></div>
  <div class="stat"><span class="num">${s.avg}%</span><span class="lbl">average discount</span></div>
  <div class="stat"><span class="num">${money(s.biggest)}</span><span class="lbl">biggest saving</span></div>
</section>`;
}

export function card(d) {
  return `<li class="card">
  ${badge(d)}
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta"><strong>${escape(d.store)}</strong> · ${escape(d.category)}</p>
  <p class="price-row"><span class="price">${money(d.price)}</span><span class="was">usually <s>${money(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></p>
  <p class="saved">You save <strong>${money(saved(d))}</strong></p>
  <p class="checked">Checked ${checkedAt(d.checked)} · Source: ${escape(d.source)}</p>
  <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a>
</li>`;
}

export function resultsHtml(shown) {
  if (shown.length === 0) {
    return `<div class="empty"><strong>No deals match those filters.</strong>Try a different search, a lower minimum discount, or another category or store.</div>`;
  }
  return `<ul class="deals">${shown.map(card).join('')}</ul>`;
}

export function listPage(deals, state) {
  const shown = filterDeals(deals, state);
  const cats = categoriesOf(deals);
  const stores = storesOf(deals);
  const heading = state.category && state.category !== 'All'
    ? `${escape(state.category)} deals`
    : 'Black Friday deals';
  const chips = ['All', ...cats].map((c) =>
    `<button type="button" class="chip${(state.category || 'All') === c ? ' active' : ''}" data-category="${escape(c)}">${escape(c)}</button>`).join('');
  return `<h1>${heading}</h1>
<p class="lede"><strong>${deals.length} real deals</strong> from ${stores.length} stores, each checked on 27 Nov 2026. Search, filter and sort to find the ones worth your money — the badge tells you whether a discount is a genuine low, a strong deal or just a routine sale.</p>
<div id="stats">${statsBar(shown)}</div>
<section class="filters" aria-label="Search and filters">
  <div class="search-row">
    <label for="search">Search deals</label>
    <input id="search" type="search" placeholder="Try &quot;TV&quot;, &quot;LEGO&quot;, &quot;Dyson&quot;…" value="${escape(state.q || '')}" autocomplete="off">
  </div>
  <label>Category</label>
  <div class="chips" id="chips">${chips}</div>
  <div class="select-row">
    <div>
      <label for="store-filter">Store</label>
      <select id="store-filter">
        <option value="All">All stores</option>
        ${stores.map((s) => `<option value="${escape(s)}"${(state.store || 'All') === s ? ' selected' : ''}>${escape(s)}</option>`).join('')}
      </select>
    </div>
    <div>
      <label for="discount-filter">Minimum discount</label>
      <select id="discount-filter">
        <option value="0"${!state.minDisc ? ' selected' : ''}>Any discount</option>
        <option value="20"${state.minDisc === 20 ? ' selected' : ''}>20% or more</option>
        <option value="30"${state.minDisc === 30 ? ' selected' : ''}>30% or more</option>
        <option value="40"${state.minDisc === 40 ? ' selected' : ''}>40% or more</option>
        <option value="50"${state.minDisc === 50 ? ' selected' : ''}>50% or more</option>
      </select>
    </div>
    <div>
      <label for="sort">Sort by</label>
      <select id="sort">
        <option value="pct"${(state.sort || 'pct') === 'pct' ? ' selected' : ''}>Biggest % off</option>
        <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Biggest $ saving</option>
        <option value="priceAsc"${state.sort === 'priceAsc' ? ' selected' : ''}>Price: low to high</option>
        <option value="priceDesc"${state.sort === 'priceDesc' ? ' selected' : ''}>Price: high to low</option>
        <option value="az"${state.sort === 'az' ? ' selected' : ''}>A to Z</option>
      </select>
    </div>
  </div>
</section>
<p class="result-count" id="result-count">Showing ${shown.length} of ${deals.length} deals</p>
<div id="results">${resultsHtml(shown)}</div>`;
}

export function detailPage(d) {
  return `<p><a class="back-link" href="#/">&larr; All deals</a></p>
<article class="detail">
  ${badge(d)}
  <h1>${escape(d.title)}</h1>
  <p class="price-row"><span class="price">${money(d.price)}</span><span class="was">usually <s>${money(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></p>
  <p class="saved">You save <strong>${money(saved(d))}</strong> off the usual price.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd><a href="#/category/${encodeURIComponent(d.category)}">${escape(d.category)}</a></dd>
    <dt>Sale price</dt><dd>${money(d.price)}</dd>
    <dt>Usual price</dt><dd>${money(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — ${money(saved(d))} saved</dd>
    <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Source</dt><dd>${escape(d.source)}</dd>
  </dl>
  <section class="evidence">
    <h2>Why this price checks out</h2>
    <p>${escape(d.evidence)}</p>
  </section>
  <section class="signals">
    <h2>How we judge a real deal</h2>
    <ul>
      <li><strong>New low</strong> — the lowest price we have seen for this product, below every earlier sale we could verify.</li>
      <li><strong>Strong deal</strong> — a deep cut on the usual price (a big percentage off, or a large dollar saving) that beats the product's typical sale price.</li>
      <li><strong>Routine sale</strong> — a genuine discount, but one this product sees often; worth buying only if you were going to buy it anyway.</li>
    </ul>
    <p>Every deal on this site was checked on 27 Nov 2026 against the store page or a named roundup. Prices can change or sell out — always confirm at the store before buying.</p>
  </section>
  <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. It may have sold out and been removed, or the link may be mistyped.</p>
<p><a href="#/">See all deals</a></p>`;
}
