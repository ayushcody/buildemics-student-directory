import fs from "fs";
import { SEED_PROFILES } from "./seed";

// One JSON document holds users + profiles. Backed by Upstash/Vercel KV over REST when
// configured (persistent), otherwise a file in the OS temp dir (demo mode, may reset).
const KEY = "buildemics:db:v1";
const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const FILE = (process.env.TMPDIR || "/tmp") + "/buildemics-db-v1.json";

export const storageMode = () => (REST_URL && REST_TOKEN ? "persistent" : "temporary");

function fresh() {
  const profiles = {};
  for (const p of SEED_PROFILES) profiles[p.slug] = { ...p, seed: true };
  return { users: {}, profiles };
}

async function read() {
  if (REST_URL && REST_TOKEN) {
    const r = await fetch(REST_URL, { method: "POST", headers: { Authorization: `Bearer ${REST_TOKEN}` }, body: JSON.stringify(["GET", KEY]), cache: "no-store" });
    const j = await r.json();
    if (j.result) return JSON.parse(j.result);
    const d = fresh(); await write(d); return d;
  }
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { const d = fresh(); await write(d); return d; }
}
async function write(db) {
  if (REST_URL && REST_TOKEN) {
    await fetch(REST_URL, { method: "POST", headers: { Authorization: `Bearer ${REST_TOKEN}` }, body: JSON.stringify(["SET", KEY, JSON.stringify(db)]), cache: "no-store" });
    return;
  }
  fs.writeFileSync(FILE, JSON.stringify(db));
}

export async function getDb() { return read(); }
export async function saveDb(db) { return write(db); }

export const isPublic = (p) => p && p.consent && p.published;

export async function listPublic() {
  const db = await read();
  return Object.values(db.profiles).filter(isPublic).sort((a, b) => (b.researcher - a.researcher) || a.name.localeCompare(b.name));
}
export async function getProfile(slug) { const db = await read(); return db.profiles[slug] || null; }

// What the outside world may see. Private fields never leave this function.
export function publicView(p) {
  const v = { slug: p.slug, name: p.name, headline: p.headline, bio: p.bio, skills: p.skills, subjects: p.subjects, research: p.research, projects: p.projects, links: p.links, researcher: !!p.researcher, updatedAt: p.updatedAt };
  if (!p.privacy?.hideSchool) v.school = p.school;
  if (!p.privacy?.hideGrade) v.grade = p.grade;
  if (p.privacy?.showEmail && p.email) v.email = p.email;
  return v;
}
