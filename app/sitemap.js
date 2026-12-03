import { listPublic } from "@/lib/store";
import { siteUrl } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const list = await listPublic();
  return [{ url: siteUrl(), changeFrequency: "daily", priority: 1 }, ...list.map((p) => ({ url: `${siteUrl()}/students/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly", priority: p.researcher ? 0.9 : 0.7 }))];
}
