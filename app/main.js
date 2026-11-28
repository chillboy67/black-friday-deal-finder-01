// A deal finder: every deal and a page for each, on hash routes. The deals
// live in data.js, so the site needs no network to show them; each deal links
// out to its store. Search, category, store, minimum-discount and sort
// controls all filter the same list live, with no page reload.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict explained
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_AT } from './data.js';
import { deal, list, missing, rows, statsFor } from './views.js';

const app = document.getElementById('app');
const stats = statsFor(deals, CHECKED_AT);

function byPct(a, b) {
  return Math.round((1 - b.price / b.was) * 100) - Math.round((1 - a.price / a.was) * 100);
}

function applyFilters() {
  const q = document.getElementById('q').value.trim().toLowerCase();
  const cat = document.getElementById('cat').value;
  const store = document.getElementById('store').value;
  const minOff = Number(document.getElementById('minoff').value);
  const sort = document.getElementById('sort').value;
  let shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (cat && d.category !== cat) return false;
    if (store && d.store !== store) return false;
    if (Math.round((1 - d.price / d.was) * 100) < minOff) return false;
    return true;
  });
  if (sort === 'saved') shown = [...shown].sort((a, b) => b.was - b.price - (a.was - a.price));
  else if (sort === 'price') shown = [...shown].sort((a, b) => a.price - b.price);
  else shown = [...shown].sort(byPct);
  document.getElementById('deals').innerHTML = rows(shown);
  document.getElementById('count').textContent =
    shown.length === deals.length
      ? `Showing all ${deals.length} deals, biggest discount first. Prices checked Nov 28, 2026 - confirm at the store before buying.`
      : `Showing ${shown.length} of ${deals.length} deals. Prices checked Nov 28, 2026 - confirm at the store before buying.`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    if (found) {
      const similar = deals
        .filter((d) => d.category === found.category && d.id !== found.id)
        .sort(byPct)
        .slice(0, 3);
      app.innerHTML = deal(found, similar);
    } else {
      app.innerHTML = missing();
    }
  } else {
    document.title = 'Black Friday Deal Finder - real deals, checked';
    app.innerHTML = list([...deals].sort(byPct), stats);
    for (const id of ['q', 'cat', 'store', 'minoff', 'sort']) {
      const el = document.getElementById(id);
      el.addEventListener('input', applyFilters);
      el.addEventListener('change', applyFilters);
    }
    applyFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
