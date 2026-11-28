/* PriceProof views — pure renderers from data.js + UI state. */
"use strict";

const VERDICTS = ["TRUE LOW", "STRONG", "FAIR", "ROUTINE", "INFLATED"];
const VCLASS = { "TRUE LOW": "v-low", "STRONG": "v-strong", "FAIR": "v-fair", "ROUTINE": "v-routine", "INFLATED": "v-inflated" };

function pctOff(d) { return (1 - d.price / d.usual) * 100; }
function pctBadge(d) {
  const p = pctOff(d);
  if (p < 0) return `<span class="pct pct-above">${Math.abs(p).toFixed(0)}% ABOVE ${d.usualLabel.toUpperCase()}</span>`;
  return `<span class="pct">${p.toFixed(0)}% off</span>`;
}
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

/* A link to the product at its store: the store's own search for the product
   where the store has a stable search URL, else the store's homepage. */
const STORE_SEARCH = {
  "Amazon": q => "https://www.amazon.com/s?k=" + encodeURIComponent(q),
  "Walmart": q => "https://www.walmart.com/search?q=" + encodeURIComponent(q),
  "Best Buy": q => "https://www.bestbuy.com/site/searchpage.jsp?st=" + encodeURIComponent(q),
  "Target": q => "https://www.target.com/s?searchTerm=" + encodeURIComponent(q),
  "Newegg": q => "https://www.newegg.com/p/pl?d=" + encodeURIComponent(q),
  "Home Depot": q => "https://www.homedepot.com/s/" + encodeURIComponent(q),
};
const STORE_HOME = {
  "Dell.com": "https://www.dell.com", "HP.com": "https://www.hp.com",
  "Samsung.com": "https://www.samsung.com", "TCL.com": "https://www.tcl.com",
  "Google Store": "https://store.google.com", "Bose.com": "https://www.bose.com",
  "Sonos.com": "https://www.sonos.com", "Philips Hue": "https://www.philips-hue.com",
  "PlayStation Direct": "https://direct.playstation.com", "Woot": "https://www.woot.com",
};
function storeUrl(d) {
  const q = d.name.replace(/"/g, "").replace(/\s+—\s+.*$/, "");
  return STORE_SEARCH[d.store] ? STORE_SEARCH[d.store](q) : (STORE_HOME[d.store] || "#/");
}
function storeLink(d) {
  return `<a class="store-link" href="${storeUrl(d)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>`;
}

function stats() {
  const lows = DEALS.filter(d => d.verdict === "TRUE LOW").length;
  const stores = new Set(DEALS.map(d => d.store)).size;
  const savings = DEALS.reduce((s, d) => s + (d.usual - d.price), 0);
  return { n: DEALS.length, lows, stores, savings };
}

function couponStrip() {
  return `<section class="coupons"><h2>Verified coupon codes <span class="h2note">published this week — source named for each</span></h2>
  <div class="coupon-row">${COUPONS.map(c => `
    <div class="coupon"><div class="coupon-code">${esc(c.code)}</div>
    <div class="coupon-what"><b>${esc(c.store)}</b> — ${esc(c.what)}</div>
    <div class="coupon-src">via ${esc(c.source)}</div></div>`).join("")}
  </div></section>`;
}

function statsStrip() {
  const s = stats();
  return `<section class="stats">
    <div class="stat"><div class="stat-n">${s.n}</div><div class="stat-l">verified deals listed</div></div>
    <div class="stat"><div class="stat-n">${s.stores}</div><div class="stat-l">stores tracked</div></div>
    <div class="stat stat-hero"><div class="stat-n">${s.lows} / ${s.n}</div><div class="stat-l">verified all-time lows (${Math.round(s.lows / s.n * 100)}%)</div></div>
    <div class="stat"><div class="stat-n">${TRAPS.length}</div><div class="stat-l">traps flagged</div></div>
    <div class="stat"><div class="stat-n">${money0(s.savings)}</div><div class="stat-l">total verified savings vs usual price</div></div>
    <div class="stat"><div class="stat-n">Nov 28</div><div class="stat-l">every price checked Nov 28, 2026 (UTC)</div></div>
  </section>`;
}

function verdictChips(state) {
  const counts = {};
  VERDICTS.forEach(v => counts[v] = DEALS.filter(d => d.verdict === v).length);
  const chip = (v, n) => `<button class="chip ${VCLASS[v]} ${state.verdict === v ? "on" : ""}" data-action="verdict" data-v="${v}">${v} <b>${n}</b></button>`;
  return `<div class="chips"><span class="chips-l">Verdict:</span>
    <button class="chip ${state.verdict === "All" ? "on" : ""}" data-action="verdict" data-v="All">All <b>${DEALS.length}</b></button>
    ${VERDICTS.map(v => chip(v, counts[v])).join("")}</div>`;
}

function top3() {
  const top = [...DEALS].sort((a, b) => b.score - a.score).slice(0, 3);
  return `<section class="top3"><h2>Top 3 best buys <span class="h2note">highest verified scores</span></h2>
  <div class="top3-row">${top.map((d, i) => `
    <a class="top3-card" href="#/deal/${d.id}">
      <div class="top3-rank">#${i + 1}</div>
      <div class="top3-main"><div class="top3-name">${esc(d.name)}</div>
      <div class="top3-sub">${esc(d.store)} · ${money(d.price)} <s>${money(d.usual)}</s> · ${pctOff(d).toFixed(0)}% off</div>
      <div class="top3-note">${esc(d.note)}</div></div>
      <div class="score ${VCLASS[d.verdict]}">${d.score}</div>
    </a>`).join("")}</div></section>`;
}

function sidebar(state) {
  const byStore = {};
  DEALS.forEach(d => byStore[d.store] = (byStore[d.store] || 0) + 1);
  const byCat = {};
  DEALS.forEach(d => byCat[d.cat] = (byCat[d.cat] || 0) + 1);
  const storeRows = Object.entries(byStore).sort((a, b) => b[1] - a[1]).map(([name, n]) => {
    const meta = STORES.find(s => s.name === name);
    return `<button class="side-row ${state.store === name ? "on" : ""}" data-action="store" data-v="${esc(name)}">
      <span>${esc(name)}</span><b>${n}</b></button>
      ${state.store === name && meta ? `<div class="side-note">${esc(meta.ends)}</div>` : ""}`;
  }).join("");
  const catRows = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([name, n]) =>
    `<button class="side-row ${state.cat === name ? "on" : ""}" data-action="cat" data-v="${esc(name)}"><span>${esc(name)}</span><b>${n}</b></button>`).join("");
  return `<aside class="sidebar">
    <h3>Stores</h3>
    <button class="side-row ${state.store === "All" ? "on" : ""}" data-action="store" data-v="All"><span>All stores</span><b>${DEALS.length}</b></button>
    ${storeRows}
    <h3>Categories</h3>
    <button class="side-row ${state.cat === "All" ? "on" : ""}" data-action="cat" data-v="All"><span>All categories</span><b>${DEALS.length}</b></button>
    ${catRows}
    <div class="side-box"><b>How to read a score</b><br>86–99 verified true low · 72–85 strong · 55–71 fair · 38–54 routine · 10–37 inflated anchor. Full method → <a href="#/method">Method</a></div>
  </aside>`;
}

function filtered(state) {
  let list = DEALS.filter(d =>
    (state.store === "All" || d.store === state.store) &&
    (state.cat === "All" || d.cat === state.cat) &&
    (state.verdict === "All" || d.verdict === state.verdict) &&
    (state.tier === 0 || pctOff(d) >= state.tier) &&
    (state.q === "" || (d.name + " " + d.store + " " + d.cat).toLowerCase().includes(state.q)));
  const sorters = {
    score: (a, b) => b.score - a.score,
    pct: (a, b) => pctOff(b) - pctOff(a),
    saving: (a, b) => (b.usual - b.price) - (a.usual - a.price),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  return list.sort(sorters[state.sort] || sorters.score);
}

function cardHTML(d, state) {
  const inList = state.shortlist.has(d.id);
  if (state.view === "list") {
    return `<article class="card listrow">
      <div class="score ${VCLASS[d.verdict]}">${d.score}</div>
      <div class="lr-main"><a class="card-name" href="#/deal/${d.id}">${esc(d.name)}</a>
      <div class="card-meta">${esc(d.store)} · ends ${esc(d.ends)} · <span class="verdict ${VCLASS[d.verdict]}">${d.verdict}</span></div>
      <div class="card-note">${esc(d.note)}</div>
      <div class="card-src">Source: ${esc(d.source)} · checked ${esc(d.checked)}</div></div>
      <div class="lr-price"><div class="price">${money(d.price)}</div><div class="usual"><s>${money(d.usual)}</s> ${esc(d.usualLabel)}</div>${pctBadge(d)}</div>
      <div class="lr-spark">${sparkline(d.hist, d.verdict)}</div>
      <div class="card-actions"><button data-action="shortlist" data-v="${d.id}">${inList ? "✓ Shortlisted" : "+ Shortlist"}</button>${storeLink(d)}</div>
    </article>`;
  }
  return `<article class="card">
    <div class="card-top"><span class="verdict ${VCLASS[d.verdict]}">${d.verdict}</span><div class="score ${VCLASS[d.verdict]}">${d.score}</div></div>
    <a class="card-name" href="#/deal/${d.id}">${esc(d.name)}</a>
    <div class="card-meta">${esc(d.store)} · ends ${esc(d.ends)}</div>
    <div class="card-price"><span class="price">${money(d.price)}</span> <s>${money(d.usual)}</s> ${pctBadge(d)}</div>
    <div class="usual-l">usual: ${esc(d.usualLabel)}</div>
    ${sparkline(d.hist, d.verdict)}
    <div class="card-note">${esc(d.note)}</div>
    <div class="card-src">Source: ${esc(d.source)}<br>Checked ${esc(d.checked)}</div>
    <div class="card-actions"><a class="btn" href="#/deal/${d.id}">Price history</a>
    <button data-action="shortlist" data-v="${d.id}">${inList ? "✓ Shortlisted" : "+ Shortlist"}</button>
    ${storeLink(d)}</div>
  </article>`;
}

function homeView(state) {
  const list = filtered(state);
  return `${couponStrip()}${statsStrip()}${verdictChips(state)}${top3()}
  <div class="layout">${sidebar(state)}
  <section class="maincol">
    <div class="toolbar">
      <input id="q" type="search" placeholder="Search deals, stores…" value="${esc(state.qRaw)}">
      <div class="tiers"><span>Discount:</span>
        ${[0, 20, 30, 40, 50].map(t => `<button class="chip ${state.tier === t ? "on" : ""}" data-action="tier" data-v="${t}">${t === 0 ? "Any" : t + "%+"}</button>`).join("")}
      </div>
      <select id="sort">
        <option value="score" ${state.sort === "score" ? "selected" : ""}>Sort: best score</option>
        <option value="pct" ${state.sort === "pct" ? "selected" : ""}>Sort: % off</option>
        <option value="saving" ${state.sort === "saving" ? "selected" : ""}>Sort: $ saved</option>
        <option value="priceAsc" ${state.sort === "priceAsc" ? "selected" : ""}>Sort: price ↑</option>
        <option value="priceDesc" ${state.sort === "priceDesc" ? "selected" : ""}>Sort: price ↓</option>
      </select>
      <div class="toggle"><button data-action="view" data-v="grid" class="${state.view === "grid" ? "on" : ""}">Grid</button><button data-action="view" data-v="list" class="${state.view === "list" ? "on" : ""}">List</button></div>
    </div>
    <div class="result-n">${list.length} deal${list.length === 1 ? "" : "s"} shown</div>
    <div class="${state.view === "grid" ? "grid" : "listwrap"}">${list.map(d => cardHTML(d, state)).join("") || `<p class="empty">No deals match those filters. <button data-action="reset">Reset filters</button></p>`}</div>
  </section></div>`;
}

function detailView(id, state) {
  const d = DEALS.find(x => x.id === id);
  if (!d) return `<p class="empty">Deal not found. <a href="#/">Back to all deals</a></p>`;
  const cmp = COMPARES.find(c => d.name.startsWith(c.product) || c.product.startsWith(d.name.split(" (")[0]));
  const inList = state.shortlist.has(d.id);
  const rows = d.hist.map(p => `<tr><td>${esc(p[0])}</td><td>${money(p[1])}</td></tr>`).join("");
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <div class="detail-head"><div>
      <h1>${esc(d.name)}</h1>
      <div class="card-meta">${esc(d.store)} · ${esc(d.cat)} · sale ends ${esc(d.ends)}</div>
    </div><div class="score big ${VCLASS[d.verdict]}">${d.score}<span>${d.verdict}</span></div></div>
    <div class="detail-price"><span class="price xl">${money(d.price)}</span>
      <span class="usual">usual ${money(d.usual)} (${esc(d.usualLabel)})</span> ${pctBadge(d)}
      <span class="saving">you save ${money(d.usual - d.price)}</span></div>
    <h2>90-day price picture — sourced points only</h2>
    ${bigChart(d)}
    <table class="hist-table"><tr><th>When / context</th><th>Price</th></tr>${rows}</table>
    <p class="detail-note">${esc(d.note)}</p>
    <p class="card-src">Source: ${esc(d.source)} · Price checked ${esc(d.checked)} · Verdict standard: TRUE LOW only when a named source supports the price being at or below its 90-day range.</p>
    <div class="card-actions"><button data-action="shortlist" data-v="${d.id}">${inList ? "✓ On your shortlist" : "+ Add to shortlist"}</button>
    <a class="btn" href="#/shortlist">Open shortlist &amp; budget</a> ${storeLink(d)}</div>
    ${cmp ? `<h2>Same product, other stores</h2>${compareCard(cmp)}` : ""}
  </article>`;
}

function compareCard(c) {
  const rows = [...c.rows].sort((a, b) => a.price - b.price);
  const best = rows[0].price, second = rows.length > 1 ? rows[1].price : null;
  return `<div class="cmp"><h3>${esc(c.product)}</h3>
    <table class="cmp-table"><tr><th>Store</th><th>Price</th><th>Note</th></tr>
    ${rows.map((r, i) => `<tr class="${i === 0 ? "win" : ""}"><td>${i === 0 ? "★ " : ""}${esc(r.store)}</td><td><b>${money(r.price)}</b></td><td>${esc(r.note)}</td></tr>`).join("")}
    </table>
    <div class="cmp-verdict">${second !== null && second > best ? `Winner saves ${money(second - best)} vs the runner-up. ` : ""}${esc(c.verdict)}</div></div>`;
}

function compareView() {
  return `<section class="page"><h1>Cross-store compare matrix</h1>
  <p class="lede">${COMPARES.length} products priced at 2+ stores on Nov 28, 2026. Same product, same day — the store is the deal.</p>
  ${COMPARES.map(compareCard).join("")}</section>`;
}

function trapsView() {
  return `<section class="page"><h1>Traps &amp; the rejected-before-listing audit</h1>
  <p class="lede">Honesty is the product. These are the games we caught while verifying prices on Nov 28 — and the candidates we refused to list.</p>
  <h2>${TRAPS.length} traps flagged</h2>
  <div class="trap-grid">${TRAPS.map((t, i) => `<div class="trap"><div class="trap-n">TRAP ${i + 1}</div>
    <div class="trap-title">${esc(t.title)}</div><div class="trap-item">${esc(t.item)}</div>
    <div class="trap-ev">${esc(t.evidence)}</div></div>`).join("")}</div>
  <h2>Rejected before listing — ${REJECTED.length} candidates we checked and refused</h2>
  <p class="lede">Every entry below was researched on Nov 28, 2026 and excluded for the reason stated. If we can't verify it, we don't sell it to you as a deal.</p>
  <table class="rej-table"><tr><th>Candidate</th><th>Why it was rejected</th></tr>
  ${REJECTED.map(r => `<tr><td>${esc(r.item)}</td><td>${esc(r.reason)}</td></tr>`).join("")}</table></section>`;
}

function shortlistView(state) {
  const items = DEALS.filter(d => state.shortlist.has(d.id));
  const total = items.reduce((s, d) => s + d.price, 0);
  const usualTotal = items.reduce((s, d) => s + d.usual, 0);
  const budget = state.budget;
  const left = budget - total;
  return `<section class="page"><h1>Your shortlist &amp; budget</h1>
  <p class="lede">Kept in this browser tab only — nothing is sent anywhere. Add deals from any card.</p>
  ${items.length === 0 ? `<p class="empty">Your shortlist is empty. <a href="#/">Browse the verified deals</a> and tap “+ Shortlist”.</p>` : `
  <table class="sl-table"><tr><th>Deal</th><th>Store</th><th>Price</th><th>Usual</th><th></th></tr>
  ${items.map(d => `<tr><td><a href="#/deal/${d.id}">${esc(d.name)}</a> <span class="verdict ${VCLASS[d.verdict]}">${d.verdict}</span></td><td>${esc(d.store)}</td><td><b>${money(d.price)}</b></td><td><s>${money(d.usual)}</s></td><td><button data-action="shortlist" data-v="${d.id}">Remove</button></td></tr>`).join("")}
  <tr class="sl-total"><td colspan="2">Total</td><td><b>${money(total)}</b></td><td><s>${money(usualTotal)}</s></td><td></td></tr></table>
  <div class="budget"><label>Your budget $ <input id="budget" type="number" min="0" step="10" value="${budget || ""}" placeholder="e.g. 1000"></label>
  ${budget ? `<div class="budget-out ${left < 0 ? "over" : ""}">${left < 0 ? `Over budget by ${money(-left)}` : `${money(left)} left of your ${money(budget)} budget`} · shortlist saves ${money(usualTotal - total)} vs usual prices</div>` : `<div class="budget-out">Shortlist saves ${money(usualTotal - total)} vs usual prices. Set a budget to see what's left.</div>`}
  </div>`}</section>`;
}

function methodView() {
  const s = stats();
  return `<section class="page"><h1>Methodology — how every price here was verified</h1>
  <div class="method-grid">
  <div class="method-box"><h2>The numbers</h2><ul>
    <li><b>${s.n} deals listed</b> across <b>${s.stores} stores</b>, in 10 categories.</li>
    <li><b>${s.lows} verified all-time / true lows</b> — ${Math.round(s.lows / s.n * 100)}% of everything listed. A deal earns TRUE LOW only when a named source supports its price being at or below its 90-day range (a tracker's “all-time low”, a published 90-day low/average it beats, or a documented price history it undercuts).</li>
    <li><b>${REJECTED.length} candidates rejected before listing</b> (listed in full on the Traps page) and <b>${TRAPS.length} traps flagged</b> — most traps are deals we still list, with the game named on the card.</li>
    <li><b>140+ priced candidates read</b> on Nov 28, 2026 between 13:47 and 15:35 UTC, from retailer Black Friday pages/ads and named deals desks.</li>
    <li><b>100% source-attributed.</b> Every card names its source and the time it was checked. Zero invented MSRPs: where a usual price could not be verified, the deal was rejected, not padded.</li>
    <li>Every discount % on this site is computed from the two prices printed beside it. Check our arithmetic — that's the point.</li>
  </ul></div>
  <div class="method-box"><h2>Source kinds</h2><ul>
    <li>Retailer Black Friday pages and ads (Best Buy, Walmart, Target, Dell, HP, TCL, Samsung, Google Store…)</li>
    <li>Price-watch reporting with dated histories (TechCity's Oct 29 → Nov 20 TV watch; Price Pickr's 90-day lows)</li>
    <li>Deals desks that publish their own tracking (9to5Toys, 9to5Google, Slickdeals frontpage, DealNews, The Shortcut, The Verge, HotHardware, PhoneArena, Tom's Guide, CNN Underscored, Business Insider, Mashable, BestReviews)</li>
  </ul>
  <h2>Verdict bands</h2><ul>
    <li><b>TRUE LOW (86–99)</b> — at/below its documented 90-day range.</li>
    <li><b>STRONG (72–85)</b> — a deep, real cut; not certified the floor.</li>
    <li><b>FAIR (55–71)</b> — a genuine but ordinary discount, or trackers disagree.</li>
    <li><b>ROUTINE (38–54)</b> — the same price as last month, or beaten elsewhere.</li>
    <li><b>INFLATED (10–37)</b> — the anchor is padded, fictional, or the “sale” price sits above MSRP.</li>
  </ul></div></div>
  <h2>Per-store promo end dates (as published Nov 28)</h2>
  <table class="rej-table"><tr><th>Store</th><th>Black Friday window</th><th>Note</th></tr>
  ${STORES.map(st => `<tr><td>${esc(st.name)}</td><td>${esc(st.ends)}</td><td>${esc(st.note)}</td></tr>`).join("")}</table>
  <p class="card-src">Prices are a snapshot of Nov 28, 2026 and will move. PriceProof is a static, offline page: it makes no network requests and stores nothing.</p></section>`;
}
