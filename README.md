# Ledger — Finance Tracker (React + Firebase)

A React + Vite finance/expense tracker with login and a Firestore database:
Dashboard, Transactions, Add Expense, Budgets, Reports and Settings.

## 1. Firebase setup (once)

1. **Web app config:** Firebase console → Project settings → Your apps → add a Web app (`</>`).
   Copy `.env.example` to `.env` and paste the values.
2. **Server-side code (everything talks to Firebase directly from the browser):** Build → Server-side code (everything talks to Firebase directly from the browser) → Sign-in method → enable **Email/Password**
   (and **Google** if you want the Google button).
3. **Firestore:** Build → Firestore Database → create a database, then open the **Rules** tab and paste
   the contents of `firestore.rules`, then **Publish**. This makes every user see only their own data.
4. Restart `npm run dev` after creating `.env` (Vite reads it only at startup).

Data layout: `users/{uid}/transactions/{id}` (one document per transaction) and
`users/{uid}/settings/main` (budget, category budgets, display name).

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

To build a production bundle:

```bash
npm run build
npm run preview
```

## Project structure

```
finance-tracker/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              # React entry point
    ├── firebase.js            # Firebase init (reads .env)
    ├── App.jsx                # Setup screen -> Login -> signed-in app, plus theme
    ├── Ledger.jsx             # Signed-in shell: sidebar + navbar + pages
    ├── hooks/useFinanceData.js # Live Firestore data + add/update/delete/settings/reset
    ├── index.css               # All styling (CSS variables for light/dark theme)
    ├── data/
    │   └── constants.js        # Nav items, categories, payment methods, ₹ formatter
    ├── utils/
    │   └── finance.js          # Turns the transaction list into summary cards, charts, recent list
    └── components/
        ├── Sidebar.jsx
        ├── Navbar.jsx
        ├── SummaryCard.jsx
        ├── ExpenseOverview.jsx  # Recharts grouped bar chart
        ├── CategoryChart.jsx    # Recharts donut chart
        ├── RecentTransactions.jsx
        ├── AddExpense.jsx       # Form to add / edit income and expenses
        ├── Transactions.jsx     # Full list with filters, edit, delete
        ├── Budgets.jsx          # Monthly + per-category budgets with progress bars
        ├── Reports.jsx          # Per-month report, charts, top expenses, CSV export
        ├── Settings.jsx         # Account, display name, theme, export, reset, import old data
        ├── Login.jsx            # Sign in / create account / Google / password reset
        └── SetupNotice.jsx      # Shown when .env is missing
```

## What's implemented

- **Dashboard page**: summary cards, income vs expense chart, category breakdown,
  recent transactions (with live search filtering).
- **Sidebar navigation**: switches the `activePage` state and highlights the active
  item. Every page besides Dashboard renders a lightweight "not built yet" placeholder.
- **Dark/light theme toggle**, persisted to `localStorage`.
- **Responsive layout**: sidebar collapses into a drawer below 1080px, cards restack
  on tablet/mobile.

## Not implemented yet

Server-side code (everything talks to Firebase directly from the browser), and the
backend/API/database layer — on purpose, per the current build phase.
