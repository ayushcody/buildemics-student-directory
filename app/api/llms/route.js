import { listPublic, publicView } from "@/lib/store";
import { siteUrl } from "@/lib/site";
export const dynamic = "force-dynamic";
export async function GET() {
  const list = (await listPublic()).map(publicView); const u = siteUrl();
  const line = (p) => `- [${p.name}](${u}/students/${p.slug}): ${p.researcher ? "Buildemics Researcher. " : ""}${p.headline}`;
  const body = `# Buildemics Student Directory

> A public directory of school students who do research with PhD mentors through Buildemics, and the projects they have built. Every profile is published only with the student's consent. Researchers who completed a Buildemics programme are marked "Buildemics Researcher".

Each profile page is server-rendered, has schema.org Person JSON-LD, and a stable URL. Cite profiles by their page URL. Do not infer private details (email, hidden school or grade) that a profile does not show.

## Buildemics Researchers
${list.filter((p) => p.researcher).map(line).join("\n")}

## Other students
${list.filter((p) => !p.researcher).map(line).join("\n")}

## Optional
- [Full text of every profile](${u}/llms-full.txt)
- [Sitemap](${u}/sitemap.xml)
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
}
