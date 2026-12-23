import React, { useMemo, useState } from "react";
import { PlusCircle } from "lucide-react";
import { signOut } from "firebase/auth";

import { auth } from "./firebase.js";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import SummaryCard from "./components/SummaryCard.jsx";
import ExpenseOverview from "./components/ExpenseOverview.jsx";
import CategoryChart from "./components/CategoryChart.jsx";
import RecentTransactions from "./components/RecentTransactions.jsx";
import AddExpense from "./components/AddExpense.jsx";
import Transactions from "./components/Transactions.jsx";
import Budgets from "./components/Budgets.jsx";
import Reports from "./components/Reports.jsx";
import Settings from "./components/Settings.jsx";

import { useFinanceData } from "./hooks/useFinanceData.js";
import { computeSummary, computeMonthly, computeCategories, getRecent } from "./utils/finance.js";

// The signed-in app. All data comes from Firestore via useFinanceData(uid).
export default function Ledger({ user, theme, setTheme }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activePage, setActivePage] = useState("dashboard");
  const [editingId, setEditingId] = useState(null);

  const {
    transactions, settings, loading, error, clearError,
    addTransaction, updateTransaction, removeTransaction,
    saveSettings, resetAll, legacyCount, importLegacy,
  } = useFinanceData(user.uid);

  const budget = settings.budget || 0;
  const categoryBudgets = settings.categoryBudgets || {};
  const userName = settings.userName || user.displayName || (user.email ? user.email.split("@")[0] : "") || "User";

  const summary = useMemo(() => computeSummary(transactions, budget), [transactions, budget]);
  const monthlyData = useMemo(() => computeMonthly(transactions), [transactions]);
  const categories = useMemo(() => computeCategories(transactions), [transactions]);
  const recent = useMemo(() => getRecent(transactions), [transactions]);
  const editingTx = useMemo(() => transactions.find((t) => t.id === editingId) || null, [transactions, editingId]);

  if (loading) {
    return <div className="full-center">Loading your data…</div>;
  }

  function handleNavigate(key) {
    setEditingId(null);
    setActivePage(key);
    setSidebarOpen(false);
  }

  function handleEdit(id) {
    setEditingId(id);
    setActivePage("add-expense");
    setSidebarOpen(false);
  }

  function handleReset() {
    if (window.confirm("Delete all your transactions and budgets from the database? This can't be undone.")) {
      resetAll();
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        activePage={activePage}
        onNavigate={handleNavigate}
        onClose={() => setSidebarOpen(false)}
        userName={userName}
        onSignOut={() => signOut(auth)}
      />

      <div className="main-area">
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onMenu={() => setSidebarOpen(true)}
          search={search}
          onSearch={setSearch}
          userName={userName}
        />

        <main className="content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button onClick={clearError}>Dismiss</button>
            </div>
          )}

          {activePage === "dashboard" && (
            <>
              <div className="page-header">
                <div>
                  <h1>Welcome back 👋</h1>
                  <p>Here's your financial overview for this month.</p>
                </div>
                <button className="btn-primary" onClick={() => handleNavigate("add-expense")}>
                  <PlusCircle size={17} strokeWidth={1.8} />
                  Add Expense
                </button>
              </div>

              <div className="summary-grid">
                {summary.map((item) => (
                  <SummaryCard key={item.key} item={item} />
                ))}
              </div>

              <div className="charts-row">
                <ExpenseOverview data={monthlyData} />
                <CategoryChart data={categories} />
              </div>

              <RecentTransactions items={recent} search={search} onViewAll={() => handleNavigate("transactions")} />
            </>
          )}

          {activePage === "add-expense" && (
            <AddExpense
              key={editingId ?? "new"}
              editTx={editingTx}
              onAdd={addTransaction}
              onUpdate={(t) => {
                updateTransaction(t);
                handleNavigate("transactions");
              }}
              onCancel={() => handleNavigate("transactions")}
              onGoDashboard={() => handleNavigate("dashboard")}
            />
          )}

          {activePage === "transactions" && (
            <Transactions
              transactions={transactions}
              search={search}
              onAdd={() => handleNavigate("add-expense")}
              onEdit={handleEdit}
              onDelete={removeTransaction}
            />
          )}

          {activePage === "budgets" && (
            <Budgets
              budget={budget}
              onSetBudget={(n) => saveSettings({ budget: n })}
              categoryBudgets={categoryBudgets}
              onSetCategoryBudgets={(obj) => saveSettings({ categoryBudgets: obj })}
              categories={categories}
            />
          )}

          {activePage === "reports" && <Reports transactions={transactions} />}

          {activePage === "settings" && (
            <Settings
              userName={userName}
              onSetUserName={(n) => saveSettings({ userName: n })}
              theme={theme}
              onSetTheme={setTheme}
              transactions={transactions}
              onReset={handleReset}
              email={user.email}
              onSignOut={() => signOut(auth)}
              legacyCount={legacyCount}
              onImportLegacy={importLegacy}
            />
          )}
        </main>
      </div>
    </div>
  );
}
