import React, { useMemo } from "react";
import { TrendingUp, Coffee, Film, BookOpen, MapPin, ShoppingBag, FileText, MoreHorizontal } from "lucide-react";
import { fmtINR } from "../data/constants.js";

const ICONS = { TrendingUp, Coffee, Film, BookOpen, MapPin, ShoppingBag, FileText, MoreHorizontal };

export default function RecentTransactions({ items, search, onViewAll }) {
  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    );
  }, [items, search]);

  return (
    <div className="txn-panel">
      <div className="txn-head">
        <div>
          <h3 className="panel-title">Recent Transactions</h3>
          <p className="panel-sub">Your latest activity</p>
        </div>
        <button className="view-all-btn" onClick={onViewAll}>
          View All
        </button>
      </div>

      <div className="txn-list">
        {items.length === 0 && (
          <div className="txn-empty">No transactions yet. Add your first income or expense to get started.</div>
        )}
        {items.length > 0 && filtered.length === 0 && (
          <div className="txn-empty">No transactions match "{search}"</div>
        )}
        {filtered.map((t) => {
          const IconComp = ICONS[t.icon];
          return (
            <div className="txn-row" key={t.id}>
              <div className="txn-icon" style={{ background: t.bg, color: t.color }}>
                <IconComp size={18} strokeWidth={1.8} />
              </div>
              <div>
                <div className="txn-name">{t.name}</div>
                <div className="txn-meta">{t.category}</div>
              </div>
              <div className="txn-col-date">{t.date}</div>
              <div className="txn-col-method">
                <span className="txn-pay-pill">{t.method}</span>
              </div>
              <div className={"txn-amount " + (t.type === "income" ? "positive" : "negative")}>
                {t.type === "income" ? "+" : "\u2212"}
                {fmtINR(t.amount)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
