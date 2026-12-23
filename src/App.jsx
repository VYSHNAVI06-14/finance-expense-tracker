import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth, isFirebaseConfigured } from "./firebase.js";
import Login from "./components/Login.jsx";
import SetupNotice from "./components/SetupNotice.jsx";
import Ledger from "./Ledger.jsx";

// App decides what to show: setup screen -> login -> the signed-in Ledger app.
export default function App() {
  const [theme, setTheme] = useState("light");
  const [user, setUser] = useState(undefined); // undefined = still checking, null = signed out

  useEffect(() => {
    let saved = null;
    try {
      saved = localStorage.getItem("ledger-theme");
    } catch (e) {}
    if (saved === "dark" || saved === "light") setTheme(saved);
    else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("ledger-theme", theme);
    } catch (e) {}
  }, [theme]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setUser(null);
      return;
    }
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  if (!isFirebaseConfigured) return <SetupNotice />;
  if (user === undefined) return <div className="full-center">Loading…</div>;
  if (!user) return <Login />;
  return <Ledger user={user} theme={theme} setTheme={setTheme} />;
}
