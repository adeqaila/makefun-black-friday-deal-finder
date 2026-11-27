// Deal scoring: one number that lets a shopper compare deals at a glance.
// It blends how big the cut is (percent off), how much money it saves, and the
// honesty verdict from data.js, so a huge cut on a cheap item does not outrank
// a genuine all-time low on an expensive one.

export const VERDICTS = {
  low: { label: "ALL-TIME LOW", rank: 5, bonus: 30, cls: "v-low" },
  strong: { label: "STRONG DEAL", rank: 4, bonus: 18, cls: "v-strong" },
  good: { label: "GOOD PRICE", rank: 3, bonus: 8, cls: "v-good" },
  routine: { label: "ROUTINE SALE", rank: 2, bonus: 0, cls: "v-routine" },
  check: { label: "CHECK FIRST", rank: 1, bonus: -10, cls: "v-check" },
};

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function dealScore(deal) {
  // Base 25 keeps a routine sale readable (never near zero); percent off is
  // the main driver, dollars saved add up to 20 points, and the honesty
  // verdict is worth up to 30, so a true all-time low on a cheap item can
  // still outrank a big-dollar cut on a routine sale.
  const pct = percentOff(deal);
  const money = Math.min(100, saved(deal) / 10);
  const bonus = VERDICTS[deal.verdict].bonus;
  const raw = 25 + 0.5 * pct + 0.2 * money + bonus;
  return Math.max(10, Math.min(99, Math.round(raw)));
}

export function usd(n) {
  return `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }) + " UTC";
}
