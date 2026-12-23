import { useCallback, useEffect, useState } from "react";
import { collection, doc, onSnapshot, setDoc, deleteDoc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";
import { readLegacy, clearLegacy } from "../utils/legacy.js";

// Firestore layout:
//   users/{uid}/transactions/{id}   one document per transaction
//   users/{uid}/settings/main       { budget, categoryBudgets, userName }
const DEFAULT_SETTINGS = { budget: 0, categoryBudgets: {}, userName: "" };

function friendly(e) {
  if (e && e.code === "permission-denied")
    return "Firestore blocked this request. Check that your security rules allow signed-in users to access their own data.";
  if (e && e.code === "unavailable") return "Can't reach Firebase right now. Check your internet connection.";
  return (e && e.message) || "Something went wrong talking to the database.";
}

export function useFinanceData(uid) {
  const [transactions, setTransactions] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState({ tx: false, settings: false });
  const [error, setError] = useState("");
  const [legacyCount, setLegacyCount] = useState(() => readLegacy().transactions.length);

  useEffect(() => {
    setReady({ tx: false, settings: false });
    const fail = (e) => {
      setError(friendly(e));
      setReady({ tx: true, settings: true });
    };
    // Live listeners: they fire once on load, then again whenever the data changes.
    const unsubTx = onSnapshot(
      collection(db, "users", uid, "transactions"),
      (snap) => {
        setTransactions(snap.docs.map((d) => d.data()));
        setReady((r) => ({ ...r, tx: true }));
      },
      fail
    );
    const unsubSettings = onSnapshot(
      doc(db, "users", uid, "settings", "main"),
      (snap) => {
        setSettings({ ...DEFAULT_SETTINGS, ...(snap.exists() ? snap.data() : {}) });
        setReady((r) => ({ ...r, settings: true }));
      },
      fail
    );
    return () => {
      unsubTx();
      unsubSettings();
    };
  }, [uid]);

  const run = useCallback(async (fn) => {
    try {
      await fn();
    } catch (e) {
      setError(friendly(e));
    }
  }, []);

  const txRef = (id) => doc(db, "users", uid, "transactions", String(id));
  const settingsRef = () => doc(db, "users", uid, "settings", "main");

  // setDoc also works for edits: same id overwrites the document.
  const addTransaction = (t) => run(() => setDoc(txRef(t.id), t));
  const updateTransaction = (t) => run(() => setDoc(txRef(t.id), t));
  const removeTransaction = (id) => run(() => deleteDoc(txRef(id)));
  const saveSettings = (partial) => run(() => setDoc(settingsRef(), partial, { merge: true }));

  const resetAll = () =>
    run(async () => {
      const snap = await getDocs(collection(db, "users", uid, "transactions"));
      for (let i = 0; i < snap.docs.length; i += 400) {
        const batch = writeBatch(db);
        snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
      await setDoc(settingsRef(), { userName: settings.userName || "", budget: 0, categoryBudgets: {} });
    });

  // One-time import of data saved by the older browser-only version.
  const importLegacy = () =>
    run(async () => {
      const legacy = readLegacy();
      for (let i = 0; i < legacy.transactions.length; i += 400) {
        const batch = writeBatch(db);
        legacy.transactions.slice(i, i + 400).forEach((t) => batch.set(txRef(t.id), t));
        await batch.commit();
      }
      const patch = {};
      if (legacy.budget > 0 && !(settings.budget > 0)) patch.budget = legacy.budget;
      if (Object.keys(legacy.categoryBudgets).length && Object.keys(settings.categoryBudgets || {}).length === 0) {
        patch.categoryBudgets = legacy.categoryBudgets;
      }
      if (Object.keys(patch).length) await setDoc(settingsRef(), patch, { merge: true });
      clearLegacy();
      setLegacyCount(0);
    });

  return {
    transactions,
    settings,
    loading: !(ready.tx && ready.settings),
    error,
    clearError: () => setError(""),
    addTransaction,
    updateTransaction,
    removeTransaction,
    saveSettings,
    resetAll,
    legacyCount,
    importLegacy,
  };
}
