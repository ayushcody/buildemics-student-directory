import Link from "next/link";
import { listPublic, publicView } from "@/lib/store";
import { filterProfiles } from "@/lib/search";
import StudentCard from "@/components/StudentCard";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const uniq = (list, key) => [...new Set(list.flatMap((p) => p[key] || []))].sort((a, b) => a.localeCompare(b));

export default async function Directory({ searchParams }) {
  const q = (searchParams.q || "").toString(); const skill = (searchParams.skill || "").toString(); const subject = (searchParams.subject || "").toString(); const grade = (searchParams.grade || "").toString();
  const all = (await listPublic()).map((p) => ({ ...publicView(p), privacy: p.privacy }));
  const list = filterProfiles(all, { q, skill, subject, grade });
  const grades = [...new Set(all.map((p) => p.grade).filter(Boolean))].sort((a, b) => parseInt(a.replace(/\D/g, "")) - parseInt(b.replace(/\D/g, "")));
  const searching = q || skill || subject || grade;
  const researchers = list.filter((p) => p.researcher); const others = list.filter((p) => !p.researcher);
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: "Buildemics Student Directory", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl()}/students/${p.slug}`, name: p.name })) };
  let n = 0;
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Student directory</p>
            <h1 className="hero-title">Students doing real research, and what they built.</h1>
            <p className="hero-copy">Each card is a student who chose to be here. Researchers who finished a programme with a PhD mentor come first.</p>
          </div>
          <form className="search" action="/" method="get" role="search">
            <label htmlFor="q" className="label">Search the directory</label>
            <div className="search-row">
              <input id="q" name="q" type="search" defaultValue={q} placeholder="Try “students who did climate research”" autoComplete="off" />
              <button className="btn btn-primary" type="submit">Search</button>
            </div>
            <div className="filters">
              <label>Skill<select name="skill" defaultValue={skill}><option value="">Any</option>{uniq(all, "skills").map((s) => <option key={s}>{s}</option>)}</select></label>
              <label>Subject<select name="subject" defaultValue={subject}><option value="">Any</option>{uniq(all, "subjects").map((s) => <option key={s}>{s}</option>)}</select></label>
              <label>Grade<select name="grade" defaultValue={grade}><option value="">Any</option>{grades.map((s) => <option key={s}>{s}</option>)}</select></label>
              {searching && <Link href="/" className="clear">Clear all</Link>}
            </div>
          </form>
        </div>
      </section>

      <div className="wrap">
        <p className="count" aria-live="polite">{list.length} {list.length === 1 ? "student" : "students"}{searching ? " match" : ""}</p>
        {list.length === 0 && (
          <div className="empty"><p className="empty-title">No one matches that yet.</p><p>Try a broader word like “data” or “biology”, or <Link href="/">clear the filters</Link>.</p></div>
        )}
        {researchers.length > 0 && (<section aria-labelledby="r-h"><h2 id="r-h" className="section-h">Buildemics Researchers <span>{researchers.length}</span></h2><div className="grid">{researchers.map((p) => <StudentCard key={p.slug} p={p} n={++n} />)}</div></section>)}
        {others.length > 0 && (<section aria-labelledby="a-h"><h2 id="a-h" className="section-h">{researchers.length ? "More students" : "Students"} <span>{others.length}</span></h2><div className="grid">{others.map((p) => <StudentCard key={p.slug} p={p} n={++n} />)}</div></section>)}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
