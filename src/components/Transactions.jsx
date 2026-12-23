import React, { useMemo, useState } from "react";
import { PlusCircle, Pencil, Trash2, TrendingUp, Coffee, Film, BookOpen, MapPin, ShoppingBag, FileText, MoreHorizontal } from "lucide-react";
import { EXPENSE_CATEGORIES, fmtINR } from "../data/constants.js";
import { decorateTx, monthLabel, sortNewestFirst } from "../utils/finance.js";

const ICONS = { TrendingUp, Coffee, Film, BookOpen, MapPin, ShoppingBag, FileText, MoreHorizontal };
const r2 = (n) => Math.round(n * 100) / 100;

export default function Transactions({ transactions, search, onAdd, onEdit, onDelete }) {
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("all");

  const months = useMemo(
    () => [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort().reverse(),
    [transactions]
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortNewestFirst(
      transactions.filter(
        (t) =>
          (type === "all" || t.type === type) &&
          (category === "all" || t.category === category) &&
          (month === "all" || t.date.slice(0, 7) === month) &&
          (!q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || t.method.toLowerCase().includes(q))
      )
    );
  }, [transactions, search, type, category, month]);

  const income = r2(rows.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0));
  const expense = r2(rows.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0));

  function handleDelete(t) {
    if (window.confirm(`Delete "${t.name}" (${fmtINR(t.amount)})?`)) onDelete(t.id);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>
            {rows.length} of {transactions.length} transaction{transactions.length === 1 ? "" : "s"}
            {search.trim() ? ` · search: “${search.trim()}”` : ""}
          </p>
        </div>
        <button className="btn-primary" onClick={onAdd}>
          <PlusCircle size={17} strokeWidth={1.8} />
          Add Expense
        </button>
      </div>

      <div className="mini-stats">
        <div className="mini-stat"><div className="l">INCOME</div><div className="v" style={{ color: "var(--positive)" }}>{fmtINR(income)}</div></div>
        <div className="mini-stat"><div className="l">EXPENSES</div><div className="v">{fmtINR(expense)}</div></div>
        <div className="mini-stat"><div className="l">NET</div><div className="v">{fmtINR(r2(income - expense))}</div></div>
      </div>

      <div className="txn-panel">
        <div className="filters">
          <select className="select" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            <option value="Income">Income</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
          <select className="select" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Filter by month">
            <option value="all">All months</option>
            {months.map((m) => (
              <option key={m} value={m}>{monthLabel(m)}</option>
            ))}
          </select>
        </div>

        <div className="txn-list">
          {transactions.length === 0 && (
            <div className="txn-empty">No transactions yet. Use “Add Expense” to record your first one.</div>
          )}
          {transactions.length > 0 && rows.length === 0 && (
            <div className="txn-empty">No transactions match your filters.</div>
          )}
          {rows.map((raw) => {
            const t = decorateTx(raw);
            const IconComp = ICONS[t.icon];
            return (
              <div className="txn-row full" key={t.id}>
                <div className="txn-icon" style={{ background: t.bg, color: t.color }}>
                  <IconComp size={18} strokeWidth={1.8} />
                </div>
                <div className="grow">
                  <div className="txn-name">{t.name}</div>
                  <div className="txn-meta">{t.category}</div>
                </div>
                <div className="txn-col-date">{t.date}</div>
                <div className="txn-col-method"><span className="txn-pay-pill">{t.method}</span></div>
                <div className={"txn-amount " + (t.type === "income" ? "positive" : "negative")}>
                  {t.type === "income" ? "+" : "\u2212"}{fmtINR(t.amount)}
                </div>
                <div className="txn-actions">
                  <button className="icon-action" onClick={() => onEdit(t.id)} aria-label={`Edit ${t.name}`} title="Edit"><Pencil size={15} strokeWidth={1.8} /></button>
                  <button className="icon-action danger" onClick={() => handleDelete(t)} aria-label={`Delete ${t.name}`} title="Delete"><Trash2 size={15} strokeWidth={1.8} /></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
