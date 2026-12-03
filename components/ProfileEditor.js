"use client";
import { useState, useRef } from "react";

const lines = (a, f) => (a || []).map(f).join("\n");
const toItems = (s, split) => s.split("\n").map((l) => l.trim()).filter(Boolean).map(split);

export default function ProfileEditor({ initial, llm, storage }) {
  const [p, setP] = useState(initial);
  const [skills, setSkills] = useState((initial.skills || []).join(", "));
  const [subjects, setSubjects] = useState((initial.subjects || []).join(", "));
  const [research, setResearch] = useState(lines(initial.research, (r) => `${r.title} | ${r.summary}`));
  const [projects, setProjects] = useState(lines(initial.projects, (r) => `${r.title} | ${r.description}${r.url ? " | " + r.url : ""}`));
  const [links, setLinks] = useState(lines(initial.links, (l) => `${l.label} | ${l.url}`));
  const [notes, setNotes] = useState(""); const [fileName, setFileName] = useState("");
  const [gen, setGen] = useState({ busy: false, msg: "", err: "" });
  const [save, setSave] = useState({ busy: false, msg: "", err: "" });
  const fileRef = useRef(null);
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const priv = (k) => (e) => setP({ ...p, privacy: { ...p.privacy, [k]: e.target.checked } });

  function applyCard(c) {
    setP((x) => ({ ...x, name: c.name || x.name, school: c.school || x.school, grade: c.grade || x.grade, headline: c.headline || x.headline, bio: c.bio || x.bio }));
    setSkills((c.skills || []).join(", ")); setSubjects((c.subjects || []).join(", "));
    setResearch(lines(c.research, (r) => `${r.title} | ${r.summary}`));
    setProjects(lines(c.projects, (r) => `${r.title} | ${r.description}${r.url ? " | " + r.url : ""}`));
    setLinks(lines(c.links, (l) => `${l.label} | ${l.url}`));
  }
  async function generate() {
    setGen({ busy: true, msg: "", err: "" });
    const fd = new FormData(); const f = fileRef.current?.files?.[0]; if (f) fd.append("resume", f); fd.append("notes", notes);
    const r = await fetch("/api/profile/generate", { method: "POST", body: fd }); const j = await r.json();
    if (!r.ok) return setGen({ busy: false, msg: "", err: j.error || "Could not build the card." });
    applyCard(j.card);
    setGen({ busy: false, err: "", msg: j.source === "ai" ? `Draft written by ${j.model}. Review every field below before you publish.` : "Draft built by the built-in resume parser (no LLM key is set on this deployment). Review and fix anything that looks off." });
    document.getElementById("review")?.scrollIntoView({ behavior: "smooth" });
  }
  function body(publish) {
    return { ...p, consent: p.consent, published: publish, skills: skills.split(",").map((s) => s.trim()).filter(Boolean), subjects: subjects.split(",").map((s) => s.trim()).filter(Boolean),
      research: toItems(research, (l) => { const [t, ...s] = l.split("|"); return { title: t.trim(), summary: s.join("|").trim() }; }),
      projects: toItems(projects, (l) => { const [t, d, u] = l.split("|"); return { title: (t || "").trim(), description: (d || "").trim(), url: (u || "").trim() }; }),
      links: toItems(links, (l) => { const [a, ...u] = l.split("|"); return { label: a.trim(), url: u.join("|").trim() }; }) };
  }
  async function persist(publish, okMsg) {
    setSave({ busy: true, msg: "", err: "" });
    const r = await fetch("/api/profile", { method: "PUT", body: JSON.stringify(body(publish)) }); const j = await r.json();
    if (!r.ok) return setSave({ busy: false, msg: "", err: j.error });
    setP(j.profile); setSave({ busy: false, err: "", msg: okMsg(j.profile) });
  }
  async function toggleConsent(on) {
    const next = { ...p, consent: on, published: on ? p.published : false }; setP(next);
    const r = await fetch("/api/profile", { method: "PUT", body: JSON.stringify({ ...body(next.published), consent: on, published: next.published }) }); const j = await r.json();
    if (r.ok) { setP(j.profile); setSave({ busy: false, err: "", msg: on ? "Consent saved. Your profile is still hidden until you publish." : "Consent withdrawn. Your profile is no longer public." }); }
  }
  const live = p.consent && p.published;

  return (
    <div className="editor">
      <ol className="steps" aria-label="Steps"><li>1 Consent</li><li>2 Upload</li><li>3 Review</li><li>4 Publish</li></ol>

      <section className="panel" aria-labelledby="s1">
        <h2 id="s1" className="panel-h"><span>1</span> Consent</h2>
        <label className="consent">
          <input type="checkbox" checked={!!p.consent} onChange={(e) => toggleConsent(e.target.checked)} />
          <span><strong>Show my profile in the Buildemics public directory.</strong><em>Anyone on the internet, including search engines and AI assistants, will be able to read the profile you publish. Turn this off at any time and it disappears.</em></span>
        </label>
        <fieldset className="privacy"><legend>Hide for the public</legend>
          <label><input type="checkbox" checked={!!p.privacy?.hideSchool} onChange={priv("hideSchool")} /> School name</label>
          <label><input type="checkbox" checked={!!p.privacy?.hideGrade} onChange={priv("hideGrade")} /> Grade</label>
          <label><input type="checkbox" checked={!!p.privacy?.showEmail} onChange={priv("showEmail")} /> Show my email ({p.email}) <em>off by default</em></label>
        </fieldset>
      </section>

      <section className="panel" aria-labelledby="s2">
        <h2 id="s2" className="panel-h"><span>2</span> Upload</h2>
        <p className="muted">Add a PDF resume, describe your projects, or both. We read the text to draft your card.</p>
        <label className="drop">
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
          <span className="drop-main">{fileName || "Choose a PDF resume"}</span><span className="drop-sub">PDF, up to 4 MB</span>
        </label>
        <label className="field">Projects or research, in your own words (optional)
          <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={"Built a rainfall explorer in Python that compares 30 years of monsoon onset dates...\nhttps://github.com/you/project"} />
        </label>
        <button className="btn btn-primary" onClick={generate} disabled={gen.busy}>{gen.busy ? "Reading your files…" : "Build my card"}</button>
        {gen.err && <p className="error" role="alert">{gen.err}</p>}
        {gen.msg && <p className="ok" role="status">{gen.msg}</p>}
        <p className="tiny">{llm ? "AI draft is on." : "No LLM key set here, so drafts use the built-in parser."} Your text is only used to draft this card.</p>
      </section>

      <section className="panel" id="review" aria-labelledby="s3">
        <h2 id="s3" className="panel-h"><span>3</span> Review and edit</h2>
        <div className="two">
          <label className="field">Name<input value={p.name} onChange={set("name")} /></label>
          <label className="field">Grade<input value={p.grade} onChange={set("grade")} placeholder="Grade 11" /></label>
        </div>
        <label className="field">School<input value={p.school} onChange={set("school")} /></label>
        <label className="field">Headline<input value={p.headline} onChange={set("headline")} maxLength={140} placeholder="One specific sentence about what you work on" /></label>
        <label className="field">About<textarea rows={3} value={p.bio} onChange={set("bio")} /></label>
        <label className="field">Skills <span className="hint">comma separated</span><input value={skills} onChange={(e) => setSkills(e.target.value)} /></label>
        <label className="field">Subjects <span className="hint">comma separated</span><input value={subjects} onChange={(e) => setSubjects(e.target.value)} /></label>
        <label className="field">Research <span className="hint">one per line: title | summary</span><textarea rows={4} value={research} onChange={(e) => setResearch(e.target.value)} /></label>
        <label className="field">Projects <span className="hint">one per line: title | description | link (optional)</span><textarea rows={4} value={projects} onChange={(e) => setProjects(e.target.value)} /></label>
        <label className="field">Links <span className="hint">one per line: label | url</span><textarea rows={2} value={links} onChange={(e) => setLinks(e.target.value)} /></label>
      </section>

      <section className="panel panel-publish" aria-labelledby="s4">
        <h2 id="s4" className="panel-h"><span>4</span> Publish</h2>
        <p className="muted">{live ? "Your profile is live." : p.consent ? "Consent is on. Publish when you are happy with the card." : "Turn on consent in step 1 before you can publish."}</p>
        <div className="actions">
          <button className="btn btn-ghost" disabled={save.busy} onClick={() => persist(live, () => "Draft saved.")}>Save draft</button>
          <button className="btn btn-primary" disabled={save.busy || !p.consent} onClick={() => persist(true, (pr) => `Published. Your card is in the directory.`)}>{live ? "Update live profile" : "Publish to directory"}</button>
          {live && <button className="btn btn-ghost" disabled={save.busy} onClick={() => persist(false, () => "Unpublished. Your profile is hidden.")}>Unpublish</button>}
          {live && <a className="btn btn-ghost" href={`/students/${p.slug}`}>View public page</a>}
        </div>
        {save.err && <p className="error" role="alert">{save.err}</p>}
        {save.msg && <p className="ok" role="status">{save.msg}</p>}
        {storage === "temporary" && <p className="tiny">Demo storage: profiles may reset when the server restarts.</p>}
      </section>
    </div>
  );
}
