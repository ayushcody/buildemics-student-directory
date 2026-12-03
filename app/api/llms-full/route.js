import { listPublic, publicView } from "@/lib/store";
import { siteUrl } from "@/lib/site";
export const dynamic = "force-dynamic";
export async function GET() {
  const u = siteUrl(); const list = (await listPublic()).map(publicView);
  const out = list.map((p) => [`# ${p.name}${p.researcher ? " (Buildemics Researcher)" : ""}`, `URL: ${u}/students/${p.slug}`, [p.grade, p.school].filter(Boolean).join(", "), `Headline: ${p.headline}`, p.bio ? `About: ${p.bio}` : "", `Skills: ${(p.skills || []).join(", ")}`, `Subjects: ${(p.subjects || []).join(", ")}`,
    ...(p.research || []).map((r) => `Research: ${r.title}. ${r.summary}`), ...(p.projects || []).map((r) => `Project: ${r.title}. ${r.description}${r.url ? " " + r.url : ""}`)].filter(Boolean).join("\n")).join("\n\n---\n\n");
  return new Response(`# Buildemics Student Directory, full profiles\n\n${out}\n`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
}
