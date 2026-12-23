import React, { useState } from "react";
import { PlusCircle, Check, Save } from "lucide-react";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, fmtINR } from "../data/constants.js";
import { todayISO } from "../utils/finance.js";

// Used for both adding a new transaction and editing an existing one (editTx).
export default function AddExpense({ editTx, onAdd, onUpdate, onCancel, onGoDashboard }) {
  const isEdit = !!editTx;
  const [type, setType] = useState(editTx ? editTx.type : "expense");
  const [name, setName] = useState(editTx ? editTx.name : "");
  const [amount, setAmount] = useState(editTx ? String(editTx.amount) : "");
  const [category, setCategory] = useState(editTx && editTx.type === "expense" ? editTx.category : EXPENSE_CATEGORIES[0].name);
  const [date, setDate] = useState(editTx ? editTx.date : todayISO());
  const [method, setMethod] = useState(editTx ? editTx.method : PAYMENT_METHODS[0]);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    const amt = Number(amount);
    if (!name.trim()) next.name = "Enter a name for this transaction.";
    if (!amount || !Number.isFinite(amt) || amt <= 0) next.amount = "Enter an amount greater than 0.";
    if (!date) next.date = "Pick a date.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = {
      id: isEdit ? editTx.id : Date.now(),
      type,
      name: name.trim(),
      amount: Math.round(amt * 100) / 100,
      category: type === "income" ? "Income" : category,
      date,
      method,
    };

    if (isEdit) {
      onUpdate(payload);
      return;
    }
    onAdd(payload);
    setSaved(`${type === "income" ? "Income" : "Expense"} "${payload.name}" (${fmtINR(payload.amount)}) added.`);
    setName("");
    setAmount("");
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{isEdit ? "Edit transaction" : "Add Expense"}</h1>
          <p>{isEdit ? "Change the details and save." : "Record income or spending — your dashboard updates instantly."}</p>
        </div>
      </div>

      <div className="add-layout">
        <form className="panel" onSubmit={handleSubmit} noValidate>
          <h3 className="panel-title">{isEdit ? "Transaction details" : "New transaction"}</h3>

          <div className="seg" role="group" aria-label="Transaction type">
            <button type="button" className={"seg-btn" + (type === "expense" ? " active expense" : "")} onClick={() => setType("expense")}>
              Expense
            </button>
            <button type="button" className={"seg-btn" + (type === "income" ? " active income" : "")} onClick={() => setType("income")}>
              Income
            </button>
          </div>

          <div className="form-grid">
            <div className="field full">
              <label htmlFor="f-name">Name</label>
              <input id="f-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={type === "income" ? "e.g. Salary" : "e.g. Grocery shopping"} />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="field">
              <label htmlFor="f-amount">Amount (₹)</label>
              <input id="f-amount" type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </div>

            <div className="field">
              <label htmlFor="f-date">Date</label>
              <input id="f-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>

            {type === "expense" && (
              <div className="field">
                <label htmlFor="f-cat">Category</label>
                <select id="f-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label htmlFor="f-method">Payment method</label>
              <select id="f-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {saved && (
            <div className="success-banner" role="status">
              <Check size={16} strokeWidth={2} />
              <span>{saved}</span>
              <button type="button" className="link-btn" onClick={onGoDashboard}>View dashboard</button>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {isEdit ? <Save size={17} strokeWidth={1.8} /> : <PlusCircle size={17} strokeWidth={1.8} />}
              {isEdit ? "Save changes" : type === "income" ? "Add Income" : "Add Expense"}
            </button>
            {isEdit && (
              <button type="button" className="view-all-btn" onClick={onCancel}>Cancel</button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
