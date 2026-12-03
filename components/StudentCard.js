import Link from "next/link";

export function Badge() { return <span className="badge"><span className="badge-dot" aria-hidden="true" />Buildemics Researcher</span>; }

export default function StudentCard({ p, n }) {
  const meta = [p.grade, p.school].filter(Boolean).join(" · ");
  return (
    <Link href={`/students/${p.slug}`} className={`card${p.researcher ? " card-r" : ""}`}>
      <div className="card-top"><span className="card-no">{String(n).padStart(2, "0")}</span>{p.researcher && <Badge />}</div>
      <h3 className="card-name">{p.name}</h3>
      <p className="card-meta">{meta || "\u00a0"}</p>
      <p className="card-headline">{p.headline}</p>
      <p className="card-skills">{(p.skills || []).slice(0, 4).join("  /  ")}</p>
      <span className="card-open">Open profile <span aria-hidden="true">→</span></span>
    </Link>
  );
}
