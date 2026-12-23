import React, { useState } from "react";
import { EXPENSE_CATEGORIES, fmtINR } from "../data/constants.js";

const r2 = (n) => Math.round(n * 100) / 100;

function BudgetBar({ spent, limit }) {
  const ratio = limit > 0 ? spent / limit : 0;
  const state = ratio > 1 ? "over" : ratio >= 0.8 ? "warn" : "ok";
  return (
    <div className={"progress " + state} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(ratio * 100))}>
      <span style={{ width: Math.min(100, ratio * 100) + "%" }} />
    </div>
  );
}

export default function Budgets({ budget, onSetBudget, categoryBudgets, onSetCategoryBudgets, categories }) {
  const spent = r2(categories.reduce((s, c) => s + c.amount, 0));

  const [budgetInput, setBudgetInput] = useState(budget > 0 ? String(budget) : "");
  const [budgetMsg, setBudgetMsg] = useState("");
  const [catInputs, setCatInputs] = useState(() =>
    Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.name, categoryBudgets[c.name] > 0 ? String(categoryBudgets[c.name]) : ""]))
  );
  const [catMsg, setCatMsg] = useState("");

  function saveBudget(e) {
    e.preventDefault();
    const n = Number(budgetInput);
    if (budgetInput === "" || !Number.isFinite(n) || n < 0) {
      setBudgetMsg("Enter 0 or a positive number.");
      return;
    }
    onSetBudget(n);
    setBudgetMsg(n > 0 ? "Monthly budget saved." : "Budget cleared.");
  }

  function saveCategoryBudgets(e) {
    e.preventDefault();
    const next = {};
    for (const c of EXPENSE_CATEGORIES) {
      const raw = catInputs[c.name];
      const n = raw === "" ? 0 : Number(raw);
      if (!Number.isFinite(n) || n < 0) {
        setCatMsg(`Check the amount for ${c.name}.`);
        return;
      }
      next[c.name] = n;
    }
    onSetCategoryBudgets(next);
    setCatMsg("Category budgets saved.");
  }

  const left = r2(budget - spent);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Budgets</h1>
          <p>Set limits for this month and see how much you've used.</p>
        </div>
      </div>

      <div className="stack">
        <form className="panel" onSubmit={saveBudget} noValidate>
          <h3 className="panel-title">Monthly budget</h3>
          <p className="panel-sub">Also powers “Remaining Budget” on the dashboard.</p>

          {budget > 0 ? (
            <>
              <div className="budget-meta">
                <span><strong>{fmtINR(spent)}</strong> spent of {fmtINR(budget)}</span>
                <span style={{ color: left < 0 ? "var(--negative)" : "var(--positive)", fontWeight: 600 }}>
                  {left < 0 ? `${fmtINR(-left)} over` : `${fmtINR(left)} left`}
                </span>
              </div>
              <BudgetBar spent={spent} limit={budget} />
            </>
          ) : (
            <p className="panel-sub" style={{ marginTop: 12 }}>No monthly budget set yet.</p>
          )}

          <div className="form-actions">
            <input className="num-input" type="number" inputMode="decimal" min="0" step="1" placeholder="Budget (₹)" aria-label="Monthly budget" value={budgetInput} onChange={(e) => { setBudgetInput(e.target.value); setBudgetMsg(""); }} />
            <button type="submit" className="btn-primary">Save budget</button>
            {budgetMsg && <span className="inline-msg">{budgetMsg}</span>}
          </div>
        </form>

        <form className="panel" onSubmit={saveCategoryBudgets} noValidate>
          <h3 className="panel-title">Category budgets</h3>
          <p className="panel-sub">Optional limits per category. Leave blank for no limit.</p>

          <div style={{ marginTop: 8 }}>
            {EXPENSE_CATEGORIES.map((c) => {
              const catSpent = (categories.find((x) => x.name === c.name) || { amount: 0 }).amount;
              const limit = categoryBudgets[c.name] || 0;
              return (
                <div className="cat-budget-row" key={c.name}>
                  <div className="cat-budget-name" style={{ gridArea: "name" }}>
                    <span className="legend-dot" style={{ background: c.color, borderRadius: "50%" }} />
                    {c.name}
                  </div>
                  <div style={{ gridArea: "bar" }}>
                    {limit > 0 ? (
                      <>
                        <BudgetBar spent={catSpent} limit={limit} />
                        <div className="budget-meta" style={{ margin: "6px 0 0 0" }}>
                          <span>{fmtINR(catSpent)} of {fmtINR(limit)}</span>
                          <span>{Math.round((catSpent / limit) * 100)}%</span>
                        </div>
                      </>
                    ) : (
                      <span className="panel-sub">{catSpent > 0 ? `${fmtINR(catSpent)} spent · no limit` : "No limit set"}</span>
                    )}
                  </div>
                  <input
                    className="num-input"
                    style={{ gridArea: "input" }}
                    type="number" inputMode="decimal" min="0" step="1" placeholder="Limit (₹)"
                    aria-label={`${c.name} budget`}
                    value={catInputs[c.name]}
                    onChange={(e) => { setCatInputs((p) => ({ ...p, [c.name]: e.target.value })); setCatMsg(""); }}
                  />
                </div>
              );
            })}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">Save category budgets</button>
            {catMsg && <span className="inline-msg">{catMsg}</span>}
          </div>
        </form>
      </div>
    </>
  );
}
