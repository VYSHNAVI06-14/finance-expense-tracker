import React, { useMemo, useState } from "react";
import { Download, TrendingUp, Coffee, Film, BookOpen, MapPin, ShoppingBag, FileText, MoreHorizontal } from "lucide-react";
import ExpenseOverview from "./ExpenseOverview.jsx";
import CategoryChart from "./CategoryChart.jsx";
import { fmtINR } from "../data/constants.js";
import { computeMonthReport, computeMonthly, computeCategories, currentMonthKey, lastMonthKeys, monthDate, monthLabel, toCSV } from "../utils/finance.js";
import { downloadText } from "../utils/download.js";

const ICONS = { TrendingUp, Coffee, Film, BookOpen, MapPin, ShoppingBag, FileText, MoreHorizontal };

export default function Reports({ transactions }) {
  const [key, setKey] = useState(currentMonthKey());
  const monthKeys = useMemo(() => lastMonthKeys(12), []);
  const label = monthLabel(key);

  const report = useMemo(() => computeMonthReport(transactions, key), [transactions, key]);
  const monthly = useMemo(() => computeMonthly(transactions, monthDate(key)), [transactions, key]);
  const categories = useMemo(() => computeCategories(transactions, monthDate(key)), [transactions, key]);

  function exportMonth() {
    downloadText(`ledger-${key}.csv`, toCSV(report.list));
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Reports</h1>
          <p>Monthly breakdown for {label}.</p>
        </div>
        <div className="page-actions">
          <select className="select" value={key} onChange={(e) => setKey(e.target.value)} aria-label="Report month">
            {monthKeys.map((k) => (
              <option key={k} value={k}>{monthLabel(k)}</option>
            ))}
          </select>
          <button className="view-all-btn" onClick={exportMonth} disabled={report.count === 0} style={report.count === 0 ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
            <Download size={14} strokeWidth={1.8} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            Download CSV
          </button>
        </div>
      </div>

      <div className="report-stats">
        <div className="card"><p className="stat-label">Income</p><div className="stat-amount" style={{ color: "var(--positive)" }}>{fmtINR(report.income)}</div></div>
        <div className="card"><p className="stat-label">Expenses</p><div className="stat-amount">{fmtINR(report.expense)}</div></div>
        <div className="card"><p className="stat-label">Net savings</p><div className="stat-amount" style={{ color: report.savings < 0 ? "var(--negative)" : "var(--text-primary)" }}>{fmtINR(report.savings)}</div></div>
        <div className="card"><p className="stat-label">Savings rate</p><div className="stat-amount">{report.rate === null ? "—" : report.rate + "%"}</div></div>
      </div>

      <div className="charts-row">
        <ExpenseOverview data={monthly} subtitle={`Income vs expenses, 6 months to ${label}`} />
        <CategoryChart data={categories} subtitle={`Spending by category, ${label}`} />
      </div>

      <div className="txn-panel">
        <div className="txn-head">
          <div>
            <h3 className="panel-title">Biggest expenses</h3>
            <p className="panel-sub">Top 5 in {label}</p>
          </div>
        </div>
        <div className="txn-list">
          {report.topExpenses.length === 0 && <div className="txn-empty">No expenses recorded for this month.</div>}
          {report.topExpenses.map((t) => {
            const IconComp = ICONS[t.icon];
            return (
              <div className="txn-row full" key={t.id}>
                <div className="txn-icon" style={{ background: t.bg, color: t.color }}><IconComp size={18} strokeWidth={1.8} /></div>
                <div className="grow">
                  <div className="txn-name">{t.name}</div>
                  <div className="txn-meta">{t.category}</div>
                </div>
                <div className="txn-col-date">{t.date}</div>
                <div className="txn-amount negative">{"\u2212"}{fmtINR(t.amount)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
