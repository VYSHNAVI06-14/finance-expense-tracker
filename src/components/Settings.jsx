import React, { useState } from "react";
import { Download, LogOut, UploadCloud } from "lucide-react";
import { toCSV } from "../utils/finance.js";
import { downloadText } from "../utils/download.js";

export default function Settings({ userName, onSetUserName, theme, onSetTheme, transactions, onReset, email, onSignOut, legacyCount, onImportLegacy }) {
  const [nameInput, setNameInput] = useState(userName);
  const [msg, setMsg] = useState("");
  const [importing, setImporting] = useState(false);

  function saveName(e) {
    e.preventDefault();
    const n = nameInput.trim();
    if (!n) {
      setMsg("Name can't be empty.");
      return;
    }
    onSetUserName(n.slice(0, 30));
    setMsg("Saved.");
  }

  async function handleImport() {
    setImporting(true);
    await onImportLegacy();
    setImporting(false);
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Account, appearance and your data.</p>
        </div>
      </div>

      <div className="stack" style={{ maxWidth: 760 }}>
        <div className="panel">
          <h3 className="panel-title">Account</h3>
          <div className="settings-row">
            <div>
              <div className="l">Signed in as</div>
              <div className="d">{email || "—"}</div>
            </div>
            <button className="view-all-btn" onClick={onSignOut}>
              <LogOut size={14} strokeWidth={1.8} style={{ verticalAlign: "-2px", marginRight: 6 }} />
              Sign out
            </button>
          </div>
        </div>

        <form className="panel" onSubmit={saveName} noValidate>
          <h3 className="panel-title">Profile</h3>
          <p className="panel-sub">Shown in the sidebar and top bar.</p>
          <div className="form-actions">
            <input className="num-input" style={{ minWidth: 220 }} maxLength={30} value={nameInput} onChange={(e) => { setNameInput(e.target.value); setMsg(""); }} aria-label="Display name" />
            <button type="submit" className="btn-primary">Save name</button>
            {msg && <span className="inline-msg">{msg}</span>}
          </div>
        </form>

        <div className="panel">
          <h3 className="panel-title">Appearance</h3>
          <p className="panel-sub">Saved on this device.</p>
          <div className="seg" role="group" aria-label="Theme">
            <button type="button" className={"seg-btn" + (theme === "light" ? " active" : "")} onClick={() => onSetTheme("light")}>Light</button>
            <button type="button" className={"seg-btn" + (theme === "dark" ? " active" : "")} onClick={() => onSetTheme("dark")}>Dark</button>
          </div>
        </div>

        <div className="panel">
          <h3 className="panel-title">Your data</h3>
          <p className="panel-sub">Stored in your Firebase database and tied to your account.</p>

          {legacyCount > 0 && (
            <div className="settings-row">
              <div>
                <div className="l">Import data from this browser</div>
                <div className="d">Found {legacyCount} transaction{legacyCount === 1 ? "" : "s"} saved by the older offline version. Import them into your account once.</div>
              </div>
              <button className="btn-primary" onClick={handleImport} disabled={importing}>
                <UploadCloud size={16} strokeWidth={1.8} />
                {importing ? "Importing…" : "Import"}
              </button>
            </div>
          )}

          <div className="settings-row">
            <div>
              <div className="l">Export all transactions</div>
              <div className="d">{transactions.length} transaction{transactions.length === 1 ? "" : "s"} as a CSV file</div>
            </div>
            <button className="view-all-btn" disabled={transactions.length === 0} style={transactions.length === 0 ? { opacity: 0.5, cursor: "not-allowed" } : undefined} onClick={() => downloadText("ledger-all-transactions.csv", toCSV(transactions))}>
              <Download size={14} strokeWidth={1.8} style={{ verticalAlign: "-2px", marginRight: 6 }} />
              Download CSV
            </button>
          </div>
          <div className="settings-row">
            <div>
              <div className="l">Reset all data</div>
              <div className="d">Deletes every transaction and all budgets from the database. Can't be undone.</div>
            </div>
            <button className="danger-btn" onClick={onReset}>Reset all data</button>
          </div>
        </div>
      </div>
    </>
  );
}
