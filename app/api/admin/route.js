import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getDb, saveDb } from "@/lib/store";

export async function POST(req) {
  const u = await currentUser(); if (!u?.isAdmin) return NextResponse.json({ error: "Admins only." }, { status: 403 });
  const { slug, researcher } = await req.json();
  const db = await getDb(); if (!db.profiles[slug]) return NextResponse.json({ error: "No such profile." }, { status: 404 });
  db.profiles[slug].researcher = !!researcher; await saveDb(db);
  return NextResponse.json({ ok: true });
}
