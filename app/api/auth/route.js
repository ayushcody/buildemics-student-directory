import { NextResponse } from "next/server";
import { createUser, verifyUser, setSession, clearSession, ADMIN_EMAILS } from "@/lib/auth";
import { getDb } from "@/lib/store";

const DEMO = [["student@buildemics-demo.test", "demo1234", "Demo Student"], ["admin@buildemics-demo.test", "demo1234", "Admin"]];
async function ensureDemo() {
  const db = await getDb();
  for (const [email, password, name] of DEMO) if (!db.users[email]) await createUser({ email, password, name });
}

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  const password = String(b.password || "");
  if (b.action === "logout") { clearSession(); return NextResponse.json({ ok: true }); }
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password needs at least 8 characters." }, { status: 400 });
  await ensureDemo();
  if (b.action === "signup") {
    const r = await createUser({ email, password, name: String(b.name || "").trim() });
    if (r.error) return NextResponse.json({ error: r.error }, { status: 409 });
  } else if (!(await verifyUser(email, password))) {
    return NextResponse.json({ error: "Email or password is not right." }, { status: 401 });
  }
  setSession(email);
  return NextResponse.json({ ok: true, admin: ADMIN_EMAILS.includes(email) });
}
