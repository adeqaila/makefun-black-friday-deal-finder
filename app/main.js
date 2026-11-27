// Bootstrap: hash routing and the filter controls. Routes:
//   #/            the deal list (filters live in the hash query)
//   #/deal/<id>   one deal, with its evidence and cross-store prices
//   #/compare     the same product at every store
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, readState, writeState } from "./filters.js";
import { comparePage, dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Lantern Deals`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else if (hash.startsWith("#/compare")) {
    document.title = "Compare across stores | Lantern Deals";
    app.innerHTML = comparePage();
  } else {
    const state = readState();
    const shown = applyFilters(state);
    document.title = "Lantern Deals — Real Black Friday deals, checked today";
    app.innerHTML = listPage(state, shown);
    wireFilters(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireFilters(state) {
  const q = document.getElementById("q");
  const sort = document.getElementById("sort");
  const store = document.getElementById("store");
  const min = document.getElementById("min");
  const verdict = document.getElementById("verdict");
  const toggle = document.getElementById("view-toggle");
  let timer = null;

  q.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = q.value;
      writeState(state);
      render();
      const next = document.getElementById("q");
      next.focus();
      next.setSelectionRange(next.value.length, next.value.length);
    }, 200);
  });
  sort.addEventListener("change", () => { state.sort = sort.value; writeState(state); render(); });
  store.addEventListener("change", () => { state.store = store.value; writeState(state); render(); });
  min.addEventListener("change", () => { state.min = Number(min.value); writeState(state); render(); });
  verdict.addEventListener("change", () => { state.verdict = verdict.value; writeState(state); render(); });
  toggle.addEventListener("click", () => {
    state.view = state.view === "list" ? "grid" : "list";
    writeState(state);
    render();
  });
  app.querySelectorAll("[data-cat]").forEach((button) => {
    button.addEventListener("click", () => {
      state.cat = button.dataset.cat;
      writeState(state);
      render();
    });
  });
}

window.addEventListener("hashchange", render);
render();
