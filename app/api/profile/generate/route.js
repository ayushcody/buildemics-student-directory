import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { pdfToText, buildCard } from "@/lib/extract";

export const maxDuration = 60;

export async function POST(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const form = await req.formData();
  const file = form.get("resume"); const notes = String(form.get("notes") || "").slice(0, 8000);
  let text = "";
  if (file && typeof file === "object" && file.size) {
    if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Resume is over 4 MB. Try a smaller PDF." }, { status: 413 });
    if (!/pdf/i.test(file.type) && !/\.pdf$/i.test(file.name)) return NextResponse.json({ error: "Resume must be a PDF." }, { status: 415 });
    try { text = await pdfToText(await file.arrayBuffer()); } catch { return NextResponse.json({ error: "Could not read that PDF. It may be a scan. Paste your projects in the notes box instead." }, { status: 422 }); }
    if (text.trim().length < 40) return NextResponse.json({ error: "That PDF has almost no readable text (probably a scan). Paste your projects in the notes box instead." }, { status: 422 });
  }
  if (!text && notes.trim().length < 20) return NextResponse.json({ error: "Upload a PDF resume or describe a project in the notes box." }, { status: 400 });
  const { card, source, model } = await buildCard(text, notes);
  return NextResponse.json({ card, source, model: model || null, chars: text.length + notes.length });
}
