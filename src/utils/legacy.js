// Data saved by the earlier (browser-only) version of the app lives in localStorage.
// These helpers let the user import it into Firebase once.
const KEYS = ["ledger-transactions", "ledger-budget", "ledger-category-budgets", "ledger-username"];

const isValidTx = (t) =>
  t &&
  Number.isFinite(t.id) &&
  (t.type === "income" || t.type === "expense") &&
  typeof t.name === "string" &&
  Number.isFinite(t.amount) &&
  t.amount > 0 &&
  typeof t.date === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
  typeof t.category === "string" &&
  typeof t.method === "string";

export function readLegacy() {
  const empty = { transactions: [], budget: 0, categoryBudgets: {} };
  try {
    const parsed = JSON.parse(localStorage.getItem("ledger-transactions") || "[]");
    const transactions = Array.isArray(parsed)
      ? parsed.filter(isValidTx).map((t) => ({
          id: t.id, type: t.type, name: t.name, amount: t.amount, category: t.category, date: t.date, method: t.method,
        }))
      : [];
    const budget = Number(localStorage.getItem("ledger-budget"));
    let categoryBudgets = {};
    try {
      const cb = JSON.parse(localStorage.getItem("ledger-category-budgets") || "{}");
      if (cb && typeof cb === "object" && !Array.isArray(cb)) {
        for (const [k, v] of Object.entries(cb)) if (Number.isFinite(Number(v)) && Number(v) > 0) categoryBudgets[k] = Number(v);
      }
    } catch (e) {}
    return { transactions, budget: Number.isFinite(budget) && budget > 0 ? budget : 0, categoryBudgets };
  } catch (e) {
    return empty;
  }
}

export function clearLegacy() {
  try {
    KEYS.forEach((k) => localStorage.removeItem(k));
  } catch (e) {}
}
