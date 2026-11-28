/* PriceProof router + UI state. Fully client-side; no network requests. */
"use strict";

const state = {
  q: "", qRaw: "", store: "All", cat: "All", verdict: "All",
  tier: 0, sort: "score", view: "grid",
  shortlist: new Set(), budget: 0,
};

const app = document.getElementById("app");

function render() {
  const hash = location.hash || "#/";
  const parts = hash.replace(/^#\//, "").split("/");
  window.scrollTo(0, 0);
  if (parts[0] === "deal" && parts[1]) app.innerHTML = detailView(parts[1], state);
  else if (parts[0] === "compare") app.innerHTML = compareView();
  else if (parts[0] === "traps") app.innerHTML = trapsView();
  else if (parts[0] === "shortlist") app.innerHTML = shortlistView(state);
  else if (parts[0] === "method") app.innerHTML = methodView();
  else app.innerHTML = homeView(state);
  document.querySelectorAll(".navlink").forEach(a => {
    a.classList.toggle("on", a.getAttribute("href") === "#/" + (parts[0] === "deal" ? "" : parts[0]));
  });
  const q = document.getElementById("q");
  if (q && state._keepFocus) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  state._keepFocus = false;
}

document.addEventListener("click", e => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const a = el.dataset.action, v = el.dataset.v;
  if (a === "verdict") state.verdict = v;
  else if (a === "store") state.store = v;
  else if (a === "cat") state.cat = v;
  else if (a === "tier") state.tier = Number(v);
  else if (a === "view") state.view = v;
  else if (a === "reset") { state.verdict = "All"; state.store = "All"; state.cat = "All"; state.tier = 0; state.q = ""; state.qRaw = ""; }
  else if (a === "shortlist") {
    state.shortlist.has(v) ? state.shortlist.delete(v) : state.shortlist.add(v);
    document.getElementById("sl-count").textContent = state.shortlist.size;
  } else return;
  render();
});

document.addEventListener("input", e => {
  if (e.target.id === "q") { state.qRaw = e.target.value; state.q = e.target.value.trim().toLowerCase(); state._keepFocus = true; render(); }
  if (e.target.id === "budget") { state.budget = Number(e.target.value) || 0; render(); }
});
document.addEventListener("change", e => {
  if (e.target.id === "sort") { state.sort = e.target.value; render(); }
});

window.addEventListener("hashchange", render);
render();
