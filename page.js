import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/store";
import AdminToggle from "@/components/AdminToggle";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };
export default async function Admin() {
  const u = await currentUser(); if (!u) redirect("/login"); if (!u.isAdmin) redirect("/");
  const db = await getDb(); const list = Object.values(db.profiles).sort((a, b) => (b.researcher - a.researcher) || (a.name || "").localeCompare(b.name || ""));
  return (
    <div className="wrap">
      <p className="eyebrow">Admin</p>
      <h1 className="page-title">Buildemics Researcher flag</h1>
      <p className="lead">Turn the badge on for students who finished a programme. Flagged students show first in the directory.</p>
      <table className="table"><thead><tr><th>Student</th><th>Status</th><th>Researcher</th></tr></thead>
        <tbody>{list.map((p) => (<tr key={p.slug}><td><strong>{p.name || "(no name yet)"}</strong><br /><span className="muted">{p.slug}</span></td><td>{p.consent && p.published ? "Public" : "Hidden"}</td><td><AdminToggle slug={p.slug} initial={!!p.researcher} /></td></tr>))}</tbody></table>
    </div>
  );
}
