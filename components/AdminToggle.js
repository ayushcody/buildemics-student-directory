"use client";
import { useState } from "react";
export default function AdminToggle({ slug, initial }) {
  const [on, setOn] = useState(initial); const [busy, setBusy] = useState(false);
  async function flip() { setBusy(true); const r = await fetch("/api/admin", { method: "POST", body: JSON.stringify({ slug, researcher: !on }) }); if (r.ok) setOn(!on); setBusy(false); }
  return <button className={`switch${on ? " on" : ""}`} role="switch" aria-checked={on} aria-label={`Researcher badge for ${slug}`} onClick={flip} disabled={busy}><span /></button>;
}
