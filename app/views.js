// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page, so a deal's text can never break the markup.
//
// The verdict is the point of this board: a discount percentage on its own
// tells you nothing, because a store can inflate the "usual" price first.
// So each card shows the cut, the dollars saved, and a verdict computed from
// the numbers: 40% off or more is a Real deal, 25-39% a Good price, under 25%
// a Mild cut. A "Lowest ever" ribbon is only shown when a source reported
// that price as the lowest ever tracked - never claimed from the numbers alone.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const pct = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export function verdict(d) {
  const p = pct(d);
  if (p >= 40) return { label: 'Real deal', cls: 'real', note: `${p}% off - a deep cut, not a token one.` };
  if (p >= 25) return { label: 'Good price', cls: 'good', note: `${p}% off - a solid saving on a current product.` };
  return { label: 'Mild cut', cls: 'mild', note: `Only ${p}% off - real, but check the usual price was ever real before you rush.` };
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${pct(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="verdict ${v.cls}">${v.label}${d.low ? ' &middot; Lowest ever' : ''}</p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict?</a></p>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>';
  return deals.map(card).join('');
}

export function statsFor(deals, checkedAt) {
  const stores = [...new Set(deals.map((d) => d.store))];
  const categories = [...new Set(deals.map((d) => d.category))];
  return {
    count: deals.length,
    stores: stores.length,
    storeList: stores,
    categories,
    maxPct: Math.max(...deals.map(pct)),
    maxSaved: Math.max(...deals.map(saved)),
    checkedAt,
  };
}

export function list(deals, stats) {
  return `<section class="hero">
  <p class="kicker">Black Friday &middot; Cyber Monday &middot; Nov 27-30, 2026</p>
  <h1>Real Black Friday deals, checked one by one.</h1>
  <p class="lede">Every price below was read from a store page or a deals report on Nov 22-28, 2026. Each card shows the sale price, the usual price, when it was checked - and a verdict on whether the discount is actually a deal.</p>
  <p class="stats"><strong>${stats.count} deals</strong> &middot; <strong>${stats.stores} stores</strong> &middot; up to <strong>${stats.maxPct}% off</strong> &middot; <strong>${usd(stats.maxSaved)}</strong> biggest single saving</p>
</section>
<section class="controls" aria-label="Find a deal">
  <label>Search <input type="search" id="q" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;Dyson&rdquo;, &ldquo;TV&rdquo;&hellip;" autocomplete="off"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${stats.categories.map((c) => `<option>${escape(c)}</option>`).join('')}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${stats.storeList.map((s) => `<option>${escape(s)}</option>`).join('')}</select></label>
  <label>At least <select id="minoff"><option value="0">Any discount</option><option value="25">25% off</option><option value="40">40% off</option><option value="50">50% off</option></select></label>
  <label>Sort by <select id="sort"><option value="pct">Biggest % off</option><option value="saved">Biggest $ saving</option><option value="price">Lowest price</option></select></label>
</section>
<p class="verdict-key" aria-label="How the verdict works"><span class="verdict real">Real deal</span> 40%+ off &nbsp;<span class="verdict good">Good price</span> 25-39% off &nbsp;<span class="verdict mild">Mild cut</span> under 25% off</p>
<div class="deals" id="deals">${rows(deals)}</div>
<p class="count" id="count"></p>
<section class="method">
  <h2>How a deal earns its verdict</h2>
  <ol>
    <li><strong>Read the price.</strong> The sale price and the usual price were read from the store's own page or a deals report that quoted it, Nov 22-28, 2026. The source is named on every deal page.</li>
    <li><strong>Do the maths.</strong> The verdict comes from the percentage cut alone - 40% or more is a Real deal, 25-39% a Good price, under 25% a Mild cut.</li>
    <li><strong>Lowest ever is earned, not assumed.</strong> The ribbon only appears when a source reported that price as the lowest ever tracked for the product.</li>
    <li><strong>Prices move.</strong> Black Friday prices change by the hour and stock runs out. Always confirm the price at the store before you buy - the link on each card takes you there.</li>
  </ol>
  <p class="fine">All prices in US dollars. Prices checked ${day(stats.checkedAt)}. This board is not affiliated with any store named here.</p>
</section>`;
}

export function deal(d, similar) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${pct(d)}% off</span></p>
  <p class="save big">You save ${usd(saved(d))} (${pct(d)}% off the usual price)</p>
  <p class="verdict ${v.cls} big">${v.label}${d.low ? ' &middot; Lowest ever' : ''}</p>
  <h2>Is it really a deal?</h2>
  <p>${escape(v.note)}</p>
  <p>${escape(d.why)}</p>
  ${d.caveat ? `<p class="caveat"><strong>Watch out:</strong> ${escape(d.caveat)}</p>` : ''}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
  ${similar.length ? `<h2>More in ${escape(d.category)}</h2><div class="deals">${similar.map(card).join('')}</div>` : ''}
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
