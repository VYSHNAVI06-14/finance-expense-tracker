import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { fmtINR } from "../data/constants.js";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const income = payload.find((p) => p.dataKey === "income");
  const expense = payload.find((p) => p.dataKey === "expense");
  return (
    <div className="chart-tooltip-box">
      <div className="tt-title">{label} {payload[0].payload.year}</div>
      {income && (
        <div className="tt-row">
          <span className="tt-dot" style={{ background: "var(--positive)" }} />
          Income: {fmtINR(income.value)}
        </div>
      )}
      {expense && (
        <div className="tt-row">
          <span className="tt-dot" style={{ background: "var(--negative)" }} />
          Expenses: {fmtINR(expense.value)}
        </div>
      )}
    </div>
  );
}

export default function ExpenseOverview({ data, subtitle = "Income vs expenses, last 6 months" }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">Expense Overview</h3>
          <p className="panel-sub">{subtitle}</p>
        </div>
        <div className="legend">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: "var(--positive)" }} />
            Income
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: "var(--negative)" }} />
            Expenses
          </span>
        </div>
      </div>

      <div className="recharts-wrap">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} barGap={4} barCategoryGap="28%" margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--text-secondary)", fontSize: 12, fontFamily: "Inter, sans-serif" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--text-tertiary)", fontSize: 11, fontFamily: "Inter, sans-serif" }}
              axisLine={false}
              tickLine={false}
              domain={[0, (max) => Math.max(max, 10000)]}
              tickFormatter={(v) => (v >= 1000 ? v / 1000 + "k" : v)}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--surface-alt)" }} />
            <Bar dataKey="income" fill="var(--positive)" radius={[4, 4, 0, 0]} maxBarSize={22} />
            <Bar dataKey="expense" fill="var(--negative)" radius={[4, 4, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
