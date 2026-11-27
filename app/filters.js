// Filtering and sorting: the state the list page reads from the address bar,
// so a filtered view is a real address you can link to and screenshot.
// State lives in the hash: #/?q=airpods&cat=Audio&store=Amazon&min=40&verdict=low&sort=score&view=list

import { deals } from "./data.js";
import { dealScore, percentOff } from "./score.js";

export const SORTS = {
  score: { label: "Best deal first", key: "score" },
  pct: { label: "Biggest % off", key: "pct" },
  save: { label: "Biggest saving ($)", key: "save" },
  price: { label: "Lowest price", key: "price" },
};

export function defaultState() {
  return { q: "", cat: "All", store: "All", min: 0, verdict: "All", sort: "score", view: "grid" };
}

export function readState() {
  const state = defaultState();
  const hash = location.hash.replace(/^#\/?\??/, "");
  const params = new URLSearchParams(hash);
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat")) state.cat = params.get("cat");
  if (params.get("store")) state.store = params.get("store");
  if (params.get("min")) state.min = Number(params.get("min")) || 0;
  if (params.get("verdict")) state.verdict = params.get("verdict");
  if (params.get("sort") && SORTS[params.get("sort")]) state.sort = params.get("sort");
  if (params.get("view") === "list") state.view = "list";
  return state;
}

export function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "All") params.set("cat", state.cat);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min > 0) params.set("min", String(state.min));
  if (state.verdict !== "All") params.set("verdict", state.verdict);
  if (state.sort !== "score") params.set("sort", state.sort);
  if (state.view !== "grid") params.set("view", state.view);
  const query = params.toString();
  history.replaceState(null, "", query ? `#/?${query}` : "#/");
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.min > 0 && percentOff(d) < state.min) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    pct: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => (b.was - b.price) - (a.was - a.price),
    price: (a, b) => a.price - b.price,
  }[state.sort];
  shown = [...shown].sort(by);
  return shown;
}

export function totals(list) {
  const save = list.reduce((s, d) => s + (d.was - d.price), 0);
  const lows = list.filter((d) => d.verdict === "low").length;
  return { count: list.length, save: Math.round(save), lows };
}
