// Static app config (no financial data lives here any more — real data is entered by the user).

export const navItems = [
  { key: "dashboard", label: "Dashboard", icon: "Home" },
  { key: "transactions", label: "Transactions", icon: "List" },
  { key: "add-expense", label: "Add Expense", icon: "PlusCircle" },
  { key: "budgets", label: "Budgets", icon: "Target" },
  { key: "reports", label: "Reports", icon: "BarChart2" },
  { key: "settings", label: "Settings", icon: "Settings" },
];

export const EXPENSE_CATEGORIES = [
  { name: "Food", color: "#0C8B67", icon: "Coffee" },
  { name: "Travel", color: "#E7A93A", icon: "MapPin" },
  { name: "Shopping", color: "#3D5AFE", icon: "ShoppingBag" },
  { name: "Bills", color: "#D6432C", icon: "FileText" },
  { name: "Entertainment", color: "#8B5CF6", icon: "Film" },
  { name: "Education", color: "#06AED5", icon: "BookOpen" },
  { name: "Other", color: "#98A1B3", icon: "MoreHorizontal" },
];

export const INCOME_META = { name: "Income", color: "#0C8B67", icon: "TrendingUp" };

export const PAYMENT_METHODS = ["UPI", "Cash", "Debit Card", "Credit Card", "Net Banking", "Bank Transfer"];

export const SUMMARY_META = [
  { key: "balance", label: "Total Balance", icon: "Wallet", tint: "#3D5AFE", sentiment: "positive" },
  { key: "income", label: "Total Income", icon: "TrendingUp", tint: "#0C8B67", sentiment: "positive" },
  { key: "expenses", label: "Total Expenses", icon: "CreditCard", tint: "#D6432C", sentiment: "negative" },
  { key: "budget", label: "Remaining Budget", icon: "Target", tint: "#E7A93A", sentiment: "positive" },
];

export const fmtINR = (n) => {
  const abs = Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  return (n < 0 ? "\u2212" : "") + "₹" + abs;
};
