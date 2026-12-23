import React, { useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../firebase.js";

const MESSAGES = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/user-not-found": "No account found with that email.",
  "auth/wrong-password": "Incorrect password.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a bit and try again.",
  "auth/network-request-failed": "Network error. Check your internet connection.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/operation-not-allowed": "This sign-in method isn't enabled yet in the Firebase console (Authentication → Sign-in method).",
  "auth/unauthorized-domain": "This website address isn't authorised in Firebase (Authentication → Settings → Authorized domains).",
};
const friendly = (e) => MESSAGES[e && e.code] || "Something went wrong. Please try again.";

export default function Login() {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const isSignup = mode === "signup";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (isSignup && password.length < 6) {
      setError(MESSAGES["auth/weak-password"]);
      return;
    }
    setBusy(true);
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) {
          try {
            await setDoc(doc(db, "users", cred.user.uid, "settings", "main"), { userName: name.trim().slice(0, 30) }, { merge: true });
          } catch (err) {
            /* the name is optional — carry on if this fails */
          }
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Type your email above first, then click “Forgot password?”.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo("If an account exists for that email, a reset link has been sent.");
    } catch (err) {
      setError(friendly(err));
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">L</div>
          <span>Ledger</span>
        </div>
        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-sub">{isSignup ? "Start tracking your money in a minute." : "Sign in to see your finances."}</p>

        <div className="seg" role="group" aria-label="Sign in or create account" style={{ margin: "16px 0 14px 0" }}>
          <button type="button" className={"seg-btn" + (!isSignup ? " active" : "")} onClick={() => { setMode("signin"); setError(""); setInfo(""); }}>Sign in</button>
          <button type="button" className={"seg-btn" + (isSignup ? " active" : "")} onClick={() => { setMode("signup"); setError(""); setInfo(""); }}>Create account</button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          {isSignup && (
            <div className="field">
              <label htmlFor="a-name">Your name (optional)</label>
              <input id="a-name" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
          )}
          <div className="field">
            <label htmlFor="a-email">Email</label>
            <input id="a-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div className="field">
            <label htmlFor="a-pass">Password</label>
            <input id="a-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isSignup ? "new-password" : "current-password"} />
          </div>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {info && <div className="success-banner" role="status" style={{ marginTop: 0 }}>{info}</div>}

          <button type="submit" className="btn-primary" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>
            {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
          </button>
          {!isSignup && (
            <button type="button" className="link-plain" onClick={handleReset}>Forgot password?</button>
          )}
        </form>

        <div className="auth-divider"><span>or</span></div>
        <button type="button" className="google-btn" onClick={handleGoogle} disabled={busy}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
