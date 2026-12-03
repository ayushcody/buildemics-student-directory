import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getDb, saveDb } from "@/lib/store";
import { normalize } from "@/lib/extract";

export async function GET() {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const db = await getDb(); return NextResponse.json({ profile: db.profiles[u.slug] });
}

// Saves edits, consent and publish state. Public only when consent AND published are both true.
export async function PUT(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const db = await getDb(); const cur = db.profiles[u.slug];
  const card = normalize(b);
  const next = { ...cur, ...card, consent: !!b.consent, published: !!b.published && !!b.consent,
    privacy: { hideSchool: !!b.privacy?.hideSchool, hideGrade: !!b.privacy?.hideGrade, showEmail: !!b.privacy?.showEmail }, updatedAt: new Date().toISOString() };
  if (next.published && (!next.name || !next.headline)) return NextResponse.json({ error: "Add a name and a headline before publishing." }, { status: 400 });
  db.profiles[u.slug] = next; await saveDb(db);
  return NextResponse.json({ profile: next });
}
