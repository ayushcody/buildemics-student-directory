"use client";
import { useState } from "react";
export default function ShareButton({ url, title }) {
  const [done, setDone] = useState(false);
  async function share() {
    if (navigator.share) { try { await navigator.share({ url, title }); return; } catch {} }
    try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000); } catch { window.prompt("Copy this link", url); }
  }
  return <button className="btn btn-ghost" onClick={share}>{done ? "Link copied" : "Share profile"}</button>;
}
