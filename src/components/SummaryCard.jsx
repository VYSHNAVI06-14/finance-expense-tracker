import React from "react";
import { Wallet, TrendingUp, CreditCard, Target, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { fmtINR } from "../data/constants.js";

const ICONS = { Wallet, TrendingUp, CreditCard, Target };

export default function SummaryCard({ item }) {
  const IconComp = ICONS[item.icon];
  const isNew = item.trend === null; // nothing last month to compare with
  const up = isNew ? true : item.trend >= 0;
  // "positive" sentiment: trend up is good news (green). "negative" sentiment: trend up is bad news (red).
  const flat = isNew || item.trend === 0;
  const pillClass = flat
    ? "neutral"
    : item.sentiment === "positive" ? (up ? "up" : "down") : up ? "down" : "up";

  return (
    <div className="card">
      <div className="stat-card-top">
        <div>
          <p className="stat-label">{item.label}</p>
          <div className="stat-amount">{fmtINR(item.amount)}</div>
        </div>
        <div className="stat-icon" style={{ background: item.tint + "22", color: item.tint }}>
          <IconComp size={19} strokeWidth={1.8} />
        </div>
      </div>
      <div className="stat-trend">
        <span className={"trend-pill " + pillClass}>
          {isNew ? null : flat ? <Minus size={12} strokeWidth={2} /> : up ? <ArrowUp size={12} strokeWidth={2} /> : <ArrowDown size={12} strokeWidth={2} />}
          {isNew ? "New" : Math.abs(item.trend) + "%"}
        </span>
        <span className="vs-label">vs last month</span>
      </div>
    </div>
  );
}
