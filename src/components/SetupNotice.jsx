import React from "react";

export default function SetupNotice() {
  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-brand">
          <div className="brand-mark">L</div>
          <span>Ledger</span>
        </div>
        <h1>Connect Firebase to get started</h1>
        <p className="auth-sub">The app can't find your Firebase settings yet. Do this once:</p>
        <ol className="setup-steps">
          <li>In the Firebase console, open <b>Project settings → Your apps</b> and add (or open) your <b>Web app</b>.</li>
          <li>Copy the values from the config snippet it shows.</li>
          <li>In the project folder, copy <code>.env.example</code> to a new file named <code>.env</code> and paste each value after its <code>=</code>.</li>
          <li>Stop the dev server (<code>Ctrl + C</code>) and run <code>npm run dev</code> again — Vite only reads <code>.env</code> at startup.</li>
        </ol>
        <p className="auth-sub">Also turn on <b>Authentication → Email/Password</b> and create a <b>Firestore Database</b> with the rules from <code>firestore.rules</code>.</p>
      </div>
    </div>
  );
}
