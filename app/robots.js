import { siteUrl } from "@/lib/site";
export default function robots() {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/auth", "/api/profile", "/api/admin", "/profile", "/admin", "/login"] }, ...["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Google-Extended", "ClaudeBot", "anthropic-ai"].map((userAgent) => ({ userAgent, allow: ["/", "/llms.txt", "/llms-full.txt"] }))], sitemap: `${siteUrl()}/sitemap.xml`, host: siteUrl() };
}
