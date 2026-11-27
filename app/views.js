// Rendering: HTML for the list, the deal page and the compare page. Every value
// from the data is escaped before it goes into the page, and every deal card
// shows the same facts: product, store, sale price, usual price, discount,
// verdict, check time and source, and the link to the store.

import { CATEGORIES, CHECKED_LABEL, COMPARE, STORES, deals } from "./data.js";
import { checkedLabel, dealScore, percentOff, saved, usd, VERDICTS } from "./score.js";
import { SORTS, totals } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function verdictChip(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict ${v.cls}" title="${escape(d.note)}">${v.label}</span>`;
}

export function card(d) {
  const pct = percentOff(d);
  const score = dealScore(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="price-row"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">-${pct}%</span></div>
  <div class="save-line">You save ${usd(saved(d))} &middot; Deal score <b>${score}</b>/100</div>
  ${verdictChip(d)}
  <p class="why">${escape(d.note)}</p>
  <div class="meta">Checked ${checkedLabel(d.checked)} &middot; ${escape(d.source)}</div>
  <div class="card-actions"><a class="deal-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a><a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a></div>
</article>`;
}

export function row(d) {
  const pct = percentOff(d);
  const score = dealScore(d);
  return `<article class="row">
  <div class="row-main"><h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="row-sub">${escape(d.store)} &middot; ${escape(d.category)} &middot; checked ${checkedLabel(d.checked)}</div></div>
  <div class="row-price"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s></div>
  <div class="row-pct">-${pct}%</div>
  <div class="row-score">Score ${score}</div>
  ${verdictChip(d)}
  <a class="deal-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a>
</article>`;
}

export function filterBar(state) {
  const cats = ["All", ...CATEGORIES].map((c) => `<button type="button" class="chip${state.cat === c ? " on" : ""}" data-cat="${escape(c)}">${escape(c)}</button>`).join("");
  const stores = ["All", ...STORES].map((s) => `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`).join("");
  const verdicts = [["All", "Any verdict"], ["low", "All-time low"], ["strong", "Strong deal"], ["good", "Good price"], ["routine", "Routine sale"], ["check", "Check first"]]
    .map(([v, l]) => `<option value="${v}"${state.verdict === v ? " selected" : ""}>${l}</option>`).join("");
  const sorts = Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${state.sort === k ? " selected" : ""}>${v.label}</option>`).join("");
  const mins = [0, 30, 40, 50, 60].map((m) => `<option value="${m}"${state.min === m ? " selected" : ""}>${m === 0 ? "Any discount" : `At least ${m}% off`}</option>`).join("");
  return `<section class="filters" aria-label="Search and filters">
  <div class="search-row">
    <input id="q" type="search" placeholder="Search deals, stores, categories&hellip;" value="${escape(state.q)}" aria-label="Search deals">
    <select id="sort" aria-label="Sort deals">${sorts}</select>
    <button type="button" id="view-toggle" class="view-btn">${state.view === "list" ? "Grid view" : "List view"}</button>
  </div>
  <div class="chip-row" role="group" aria-label="Category">${cats}</div>
  <div class="select-row">
    <label>Store <select id="store">${stores}</select></label>
    <label>Discount <select id="min">${mins}</select></label>
    <label>Verdict <select id="verdict">${verdicts}</select></label>
  </div>
</section>`;
}

export function hero(list) {
  const t = totals(list);
  const top = [...list].sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 3);
  const podium = top.map((d, i) => `<li><span class="pod-rank">#${i + 1}</span> <a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> <b>${usd(d.price)}</b> <s>${usd(d.was)}</s> <span class="pct">-${percentOff(d)}%</span></li>`).join("");
  return `<section class="hero">
  <div class="hero-copy">
    <p class="kicker">BLACK FRIDAY &middot; CYBER MONDAY 2026</p>
    <h1>Real deals, checked today.<br>No fake discounts.</h1>
    <p class="lede">Every price below was read at the store or in a deals source that names the store, on ${escape(CHECKED_LABEL)}. Each deal carries an honest verdict: a true low, a strong price, or a sale to skip.</p>
    <p class="stats"><b>${t.count} deals</b> &middot; <b>${usd(t.save)} total saving</b> &middot; <b>${t.lows} all-time lows</b></p>
  </div>
  <div class="hero-top">
    <h2>Top 3 by deal score</h2>
    <ol class="podium">${podium}</ol>
    <p class="hero-cta"><a href="#/compare">Compare the same product across stores &rarr;</a></p>
  </div>
</section>`;
}

export function listPage(state, shown) {
  const t = totals(shown);
  const items = state.view === "list" ? shown.map(row).join("") : shown.map(card).join("");
  const empty = shown.length === 0
    ? `<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see all ${deals.length} deals.</p>`
    : "";
  return `${hero(deals)}
${filterBar(state)}
<p class="count" role="status">Showing <b>${shown.length}</b> of ${deals.length} deals &middot; ${usd(t.save)} combined saving &middot; sorted by ${escape(SORTS[state.sort].label.toLowerCase())}</p>
<div class="${state.view === "list" ? "rows" : "grid"}">${items}</div>${empty}
${methodNote()}`;
}

export function dealPage(d) {
  const pct = percentOff(d);
  const score = dealScore(d);
  const v = VERDICTS[d.verdict];
  const compare = COMPARE.find((c) => c.title === d.title);
  const compareBlock = compare
    ? `<section class="compare-block"><h2>Same product, other stores</h2>
      <table><thead><tr><th>Store</th><th>Price</th><th>Usually</th><th>Source</th></tr></thead><tbody>
      ${compare.rows.map((r) => `<tr${r.store === d.store ? ' class="here"' : ""}><td>${escape(r.store)}${r.store === d.store ? " (this deal)" : ""}</td><td><b>${usd(r.price)}</b></td><td><s>${usd(r.was)}</s></td><td>${escape(r.source)}</td></tr>`).join("")}
      </tbody></table></section>`
    : "";
  return `<p class="back"><a href="#/">&larr; All deals</a> &middot; <a href="#/compare">Compare across stores</a></p>
<article class="detail">
  <div class="detail-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span>${verdictChip(d)}</div>
  <h1>${escape(d.title)}</h1>
  <div class="detail-prices"><span class="price big">${usd(d.price)}</span><s class="was big">${usd(d.was)}</s><span class="pct big">-${pct}%</span></div>
  <p class="detail-save">You save <b>${usd(saved(d))}</b> &middot; Deal score <b>${score}</b>/100 &middot; ${escape(v.label)}</p>
  <h2>Why it is a real deal</h2>
  <p>${escape(d.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="deal-link big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">The link goes to the product search at ${escape(d.store)}. Prices can change or sell out; check the live listing before you buy.</p>
</article>
${compareBlock}
${methodNote()}`;
}

export function comparePage() {
  const blocks = COMPARE.map((c) => {
    const best = Math.min(...c.rows.map((r) => r.price));
    return `<section class="compare-block"><h2>${escape(c.title)}</h2>
    <table><thead><tr><th>Store</th><th>Price</th><th>Usually</th><th>You save</th><th>Source</th></tr></thead><tbody>
    ${c.rows.map((r) => `<tr${r.price === best ? ' class="best"' : ""}><td>${escape(r.store)}${r.price === best ? " &mdash; cheapest" : ""}</td><td><b>${usd(r.price)}</b></td><td><s>${usd(r.was)}</s></td><td>${usd(r.was - r.price)}</td><td>${escape(r.source)}</td></tr>`).join("")}
    </tbody></table></section>`;
  }).join("");
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>Same product, every store</h1>
<p class="lede">One product is rarely cheapest everywhere. These are the products we found at more than one store, with each store's checked price side by side.</p>
${blocks}
${methodNote()}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}

export function methodNote() {
  return `<footer class="method"><h2>How these deals were checked</h2>
<p>An agent read each price at the store or in a deals roundup that names the store, on ${escape(CHECKED_LABEL)}. The verdict on each deal says whether the discount is real: <b>All-time low</b> means the sources have never seen it cheaper; <b>Strong deal</b> and <b>Good price</b> are genuine cuts; <b>Routine sale</b> means the product is often about this cheap; <b>Check first</b> means the headline discount is flattered by a raised list price. Prices change fast on Black Friday — always check the live listing before you buy.</p>
<p class="credit">Lantern Deals is an independent deal finder. It is not affiliated with Amazon, Best Buy, Walmart, Target, Costco or Kohl's.</p></footer>`;
}
