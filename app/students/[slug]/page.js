import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfile, isPublic, publicView } from "@/lib/store";
import { Badge } from "@/components/StudentCard";
import ShareButton from "@/components/ShareButton";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

async function load(slug) { const p = await getProfile(slug); return isPublic(p) ? publicView(p) : null; }

export async function generateMetadata({ params }) {
  const p = await load(params.slug); if (!p) return { title: "Profile not found", robots: { index: false } };
  const desc = `${p.headline}${p.school ? ` ${p.school}.` : ""}`.trim();
  return { title: p.name, description: desc, alternates: { canonical: `/students/${p.slug}` }, openGraph: { title: `${p.name} | Buildemics Student Directory`, description: desc, type: "profile", url: `/students/${p.slug}` }, twitter: { card: "summary_large_image" } };
}

export default async function StudentPage({ params }) {
  const p = await load(params.slug); if (!p) notFound();
  const url = `${siteUrl()}/students/${p.slug}`;
  const ld = { "@context": "https://schema.org", "@type": "Person", "@id": url, name: p.name, url, description: p.headline, knowsAbout: [...(p.skills || []), ...(p.subjects || [])], ...(p.school ? { alumniOf: { "@type": "EducationalOrganization", name: p.school } } : {}), ...(p.email ? { email: p.email } : {}), sameAs: (p.links || []).map((l) => l.url), ...(p.researcher ? { award: "Buildemics Researcher (completed a Buildemics research programme)" } : {}), subjectOf: (p.research || []).map((r) => ({ "@type": "CreativeWork", name: r.title, description: r.summary })), mainEntityOfPage: url };
  return (
    <article className="wrap profile">
      <Link href="/" className="back">← All students</Link>
      <header className="p-head">
        <div>
          {p.researcher && <Badge />}
          <h1 className="p-name">{p.name}</h1>
          <p className="p-meta">{[p.grade, p.school].filter(Boolean).join(" · ")}</p>
          <p className="p-headline">{p.headline}</p>
        </div>
        <div className="p-actions"><ShareButton url={url} title={`${p.name} on the Buildemics Student Directory`} /></div>
      </header>
      <div className="p-body">
        <div className="p-main">
          {p.bio && (<section><h2 className="h-label">About</h2><p className="p-bio">{p.bio}</p></section>)}
          {p.research?.length > 0 && (<section><h2 className="h-label">Research</h2><ul className="items">{p.research.map((r, i) => <li key={i}><h3>{r.title}</h3><p>{r.summary}</p></li>)}</ul></section>)}
          {p.projects?.length > 0 && (<section><h2 className="h-label">Projects</h2><ul className="items">{p.projects.map((r, i) => <li key={i}><h3>{r.url ? <a href={r.url} rel="noopener nofollow">{r.title}</a> : r.title}</h3><p>{r.description}</p></li>)}</ul></section>)}
        </div>
        <aside className="p-side">
          {p.skills?.length > 0 && (<section><h2 className="h-label">Skills</h2><ul className="tags">{p.skills.map((s) => <li key={s}><Link href={`/?skill=${encodeURIComponent(s)}`}>{s}</Link></li>)}</ul></section>)}
          {p.subjects?.length > 0 && (<section><h2 className="h-label">Subjects</h2><ul className="tags">{p.subjects.map((s) => <li key={s}><Link href={`/?subject=${encodeURIComponent(s)}`}>{s}</Link></li>)}</ul></section>)}
          {(p.links?.length > 0 || p.email) && (<section><h2 className="h-label">Links</h2><ul className="plain">{p.links.map((l) => <li key={l.url}><a href={l.url} rel="noopener nofollow">{l.label}</a></li>)}{p.email && <li><a href={`mailto:${p.email}`}>{p.email}</a></li>}</ul></section>)}
          <p className="updated">Updated {new Date(p.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
