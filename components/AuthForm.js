"use client";
import { useState } from "react";
export default function AuthForm({ initialMode }) {
  const [mode, setMode] = useState(initialMode);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/auth", { method: "POST", body: JSON.stringify({ ...f, action: mode }) });
    const j = await r.json();
    if (!r.ok) { setErr(j.error || "Something went wrong."); setBusy(false); return; }
    window.location.href = j.admin ? "/admin" : "/profile";
  }
  return (
    <form onSubmit={submit} className="form" noValidate>
      <div className="seg" role="tablist" aria-label="Sign in or create account">
        <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => setMode("login")}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => setMode("signup")}>Create account</button>
      </div>
      {mode === "signup" && <label className="field">Full name<input value={f.name} onChange={set("name")} autoComplete="name" required /></label>}
      <label className="field">Email<input type="email" value={f.email} onChange={set("email")} autoComplete="email" required /></label>
      <label className="field">Password<input type="password" value={f.password} onChange={set("password")} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={8} /><span className="hint">At least 8 characters.</span></label>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "One moment…" : mode === "signup" ? "Create my profile" : "Sign in"}</button>
      <button type="button" className="linklike center" onClick={() => setF({ ...f, email: "student@buildemics-demo.test", password: "demo1234" })}>Use the demo student login</button>
    </form>
  );
}
