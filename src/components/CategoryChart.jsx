import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import { fmtINR } from "../data/constants.js";

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div className="chart-tooltip-box">
      <div className="tt-title">{d.name}</div>
      <div className="tt-row">
        <span className="tt-dot" style={{ background: d.color }} />
        {fmtINR(d.amount)} · {d.pct}%
      </div>
    </div>
  );
}

export default function CategoryChart({ data, subtitle = "Spending by category, this month" }) {
  const [hovered, setHovered] = useState(null);
  const total = data.reduce((s, d) => s + d.amount, 0);
  const activeItem = hovered !== null ? data[hovered] : null;
  const isEmpty = total === 0;
  const pctOf = (d) => (isEmpty ? 0 : Math.round((d.amount / total) * 100));
  const chartData = data.map((d) => ({ ...d, pct: pctOf(d) }));

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">Expense Categories</h3>
          <p className="panel-sub">{subtitle}</p>
        </div>
      </div>

      <div className="donut-wrap">
        <div className="donut-chart-box">
          <PieChart width={168} height={168}>
              <Pie
                data={isEmpty ? [{ name: "No data", amount: 0, pct: 0, color: "var(--border)" }] : chartData}
                dataKey={isEmpty ? () => 1 : "amount"}
                nameKey="name"
                innerRadius={50}
                outerRadius={76}
                paddingAngle={2}
                stroke="none"
                onMouseEnter={(_, i) => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                {(isEmpty ? [{ name: "No data", color: "var(--border)" }] : chartData).map((d, i) => (
                  <Cell
                    key={d.name}
                    fill={d.color}
                    opacity={hovered !== null && hovered !== i ? 0.35 : 1}
                    style={{ cursor: "pointer", transition: "opacity .15s ease" }}
                  />
                ))}
              </Pie>
              {!isEmpty && <Tooltip content={<CustomTooltip />} />}
          </PieChart>
          <div className="donut-center">
            <div className="donut-center-eyebrow">{activeItem ? activeItem.name.toUpperCase() : "TOTAL SPENT"}</div>
            <div className="donut-center-label">{fmtINR(activeItem ? activeItem.amount : total)}</div>
          </div>
        </div>

        <div className="cat-legend">
          {data.map((d, i) => (
            <div
              className="cat-row"
              key={d.name}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{ opacity: hovered !== null && hovered !== i ? 0.45 : 1 }}
            >
              <span className="legend-dot" style={{ background: d.color }} />
              <span className="cat-name">{d.name}</span>
              <span className="cat-pct">{pctOf(d)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
