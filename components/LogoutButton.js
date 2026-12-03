"use client";
export default function LogoutButton() {
  return <button className="linklike" onClick={async () => { await fetch("/api/auth", { method: "POST", body: JSON.stringify({ action: "logout" }) }); window.location.href = "/"; }}>Sign out</button>;
}
