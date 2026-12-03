import crypto from "crypto";
import { cookies } from "next/headers";
import { getDb, saveDb } from "./store";

const SECRET = process.env.SESSION_SECRET || "buildemics-demo-secret-change-me";
const sign = (v) => crypto.createHmac("sha256", SECRET).update(v).digest("hex");
export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "admin@buildemics-demo.test").split(",").map((s) => s.trim().toLowerCase());

export function hashPassword(pw, salt = crypto.randomBytes(12).toString("hex")) {
  return { salt, hash: crypto.scryptSync(pw, salt, 32).toString("hex") };
}
export function setSession(email) {
  const v = Buffer.from(email).toString("base64url");
  cookies().set("bd_session", `${v}.${sign(v)}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14, secure: process.env.NODE_ENV === "production" });
}
export function clearSession() { cookies().set("bd_session", "", { path: "/", maxAge: 0 }); }

export async function currentUser() {
  const c = cookies().get("bd_session")?.value;
  if (!c) return null;
  const [v, sig] = c.split(".");
  if (!v || !sig || sign(v) !== sig) return null;
  const email = Buffer.from(v, "base64url").toString();
  const db = await getDb();
  const u = db.users[email];
  if (!u) return null;
  return { email, slug: u.slug, isAdmin: ADMIN_EMAILS.includes(email) };
}

export function slugify(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "student"; }

export async function createUser({ email, password, name }) {
  const db = await getDb();
  if (db.users[email]) return { error: "An account with this email already exists. Sign in instead." };
  let slug = slugify(name || email.split("@")[0]); let n = 2; const base = slug;
  while (db.profiles[slug]) slug = `${base}-${n++}`;
  db.users[email] = { ...hashPassword(password), slug };
  db.profiles[slug] = { slug, email, name: name || "", school: "", grade: "", headline: "", bio: "", skills: [], subjects: [], research: [], projects: [], links: [], researcher: false, consent: false, published: false, privacy: { hideSchool: false, hideGrade: false, showEmail: false }, updatedAt: new Date().toISOString() };
  await saveDb(db);
  return { ok: true };
}
export async function verifyUser(email, password) {
  const db = await getDb(); const u = db.users[email];
  if (!u) return false;
  const { hash } = hashPassword(password, u.salt);
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(u.hash));
}
