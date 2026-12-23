import { EXPENSE_CATEGORIES, INCOME_META, SUMMARY_META } from "../data/constants.js";

const r2 = (n) => Math.round(n * 100) / 100;
const pad = (n) => String(n).padStart(2, "0");

// Local-time "YYYY-MM-DD" (avoids the UTC off-by-one you get from toISOString in India).
export const todayISO = () => {
  const n = new Date();
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
};

const monthKeyOfDate = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
const monthKeyOfTx = (t) => t.date.slice(0, 7);
const total = (list, type) => r2(list.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0));

export const currentMonthKey = () => monthKeyOfDate(new Date());
export const monthDate = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1);
};
export const monthLabel = (key) => monthDate(key).toLocaleDateString("en-US", { month: "long", year: "numeric" });
export const lastMonthKeys = (n = 12, now = new Date()) =>
  Array.from({ length: n }, (_, i) => monthKeyOfDate(new Date(now.getFullYear(), now.getMonth() - i, 1)));

export const initialsOf = (name) => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

// % change vs previous month. null = "new" (there was nothing last month to compare to).
const pctChange = (cur, prev) => {
  if (prev === 0) return cur === 0 ? 0 : null;
  return Math.round(((cur - prev) / Math.abs(prev)) * 1000) / 10;
};

export function computeSummary(transactions, budget, now = new Date()) {
  const curKey = monthKeyOfDate(now);
  const prevKey = monthKeyOfDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const cur = transactions.filter((t) => monthKeyOfTx(t) === curKey);
  const prev = transactions.filter((t) => monthKeyOfTx(t) === prevKey);

  const income = total(cur, "income");
  const prevIncome = total(prev, "income");
  const expenses = total(cur, "expense");
  const prevExpenses = total(prev, "expense");

  const upToNow = transactions.filter((t) => monthKeyOfTx(t) <= curKey);
  const upToPrev = transactions.filter((t) => monthKeyOfTx(t) <= prevKey);
  const balance = r2(total(upToNow, "income") - total(upToNow, "expense"));
  const prevBalance = r2(total(upToPrev, "income") - total(upToPrev, "expense"));

  const remaining = budget > 0 ? r2(budget - expenses) : 0;
  const prevRemaining = budget > 0 ? r2(budget - prevExpenses) : 0;

  const values = {
    balance: { amount: balance, trend: pctChange(balance, prevBalance) },
    income: { amount: income, trend: pctChange(income, prevIncome) },
    expenses: { amount: expenses, trend: pctChange(expenses, prevExpenses) },
    budget: { amount: remaining, trend: pctChange(remaining, prevRemaining) },
  };
  return SUMMARY_META.map((m) => ({ ...m, ...values[m.key] }));
}

// 6 months (oldest -> newest) ending with the month of `now`.
export function computeMonthly(transactions, now = new Date()) {
  const out = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKeyOfDate(d);
    const list = transactions.filter((t) => monthKeyOfTx(t) === key);
    out.push({
      month: d.toLocaleString("en-US", { month: "short" }),
      year: d.getFullYear(),
      income: total(list, "income"),
      expense: total(list, "expense"),
    });
  }
  return out;
}

// Spending per category for the month of `now`.
export function computeCategories(transactions, now = new Date()) {
  const curKey = monthKeyOfDate(now);
  const cur = transactions.filter((t) => t.type === "expense" && monthKeyOfTx(t) === curKey);
  return EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    pct: 0, // the chart component calculates percentages from amounts
    amount: r2(cur.filter((t) => t.category === c.name).reduce((s, t) => s + t.amount, 0)),
  }));
}

const formatDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// Adds icon / colour / display date for the UI.
export function decorateTx(t) {
  const meta =
    t.type === "income"
      ? INCOME_META
      : EXPENSE_CATEGORIES.find((c) => c.name === t.category) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
  return { ...t, date: formatDate(t.date), icon: meta.icon, color: meta.color, bg: meta.color + "22" };
}

export const sortNewestFirst = (list) =>
  [...list].sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));

export const getRecent = (transactions, limit = 5) => sortNewestFirst(transactions).slice(0, limit).map(decorateTx);

// Summary numbers + biggest expenses for one month ("YYYY-MM").
export function computeMonthReport(transactions, key) {
  const list = transactions.filter((t) => monthKeyOfTx(t) === key);
  const income = total(list, "income");
  const expense = total(list, "expense");
  const savings = r2(income - expense);
  return {
    income,
    expense,
    savings,
    rate: income > 0 ? Math.round((savings / income) * 100) : null,
    count: list.length,
    list,
    topExpenses: list
      .filter((t) => t.type === "expense")
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
      .map(decorateTx),
  };
}

// CSV export. Cells starting with = + - @ get a leading ' so spreadsheets don't run them as formulas.
export function toCSV(list) {
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const rows = sortNewestFirst(list).map((t) =>
    [t.date, t.type, t.name, t.category, t.method, t.amount].map(cell).join(",")
  );
  return ["Date,Type,Name,Category,Payment Method,Amount", ...rows].join("\n");
}
