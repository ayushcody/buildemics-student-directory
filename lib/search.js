// Search with light concept expansion ("climate research" also finds environment, monsoon,
// carbon...). This is a transparent lexical + concept match, not an embedding model.
const CONCEPTS = {
  climate: ["climate", "monsoon", "rainfall", "weather", "environment", "environmental", "carbon", "temperature", "agriculture"],
  environment: ["environment", "environmental", "climate", "water", "pond", "soil", "ecology", "sustainability"],
  biology: ["biology", "microbiology", "bacteria", "antibiotic", "lab", "cell", "genetics", "health"],
  health: ["health", "public health", "medicine", "antibiotic", "biology", "clinical"],
  ai: ["ai", "nlp", "machine learning", "language model", "language models", "neural", "hugging face", "llm"],
  coding: ["python", "javascript", "react", "node.js", "c++", "programming", "software", "web"],
  data: ["data", "statistics", "pandas", "analytics", "visualisation", "spreadsheets", "python"],
  space: ["space", "orbit", "orbital", "satellite", "physics", "astronomy"],
  robotics: ["robotics", "robot", "arduino", "electronics", "3d printing", "engineering"],
  economics: ["economics", "payments", "cash flow", "survey", "social science", "finance"],
  language: ["language", "linguistics", "nlp", "tamil", "hindi", "writing"],
  accessibility: ["accessibility", "screen reader", "visually impaired", "contrast"],
};
const STOP = new Set(["the", "a", "an", "of", "in", "on", "for", "and", "who", "did", "students", "student", "research", "with", "to", "about", "that", "is", "are", "how"]);

export function haystack(p) {
  return [p.name, p.headline, p.bio, p.school, p.grade, ...(p.skills || []), ...(p.subjects || []), ...(p.research || []).flatMap((r) => [r.title, r.summary]), ...(p.projects || []).flatMap((r) => [r.title, r.description])].filter(Boolean).join(" ").toLowerCase();
}
export function expand(q) {
  const toks = q.toLowerCase().split(/[^a-z0-9+.#]+/).filter((t) => t && !STOP.has(t));
  return toks.map((t) => ({ t, alts: CONCEPTS[t] || (Object.entries(CONCEPTS).find(([, v]) => v.includes(t))?.[1] ?? []) }));
}
const has = (h, t) => new RegExp(`(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(h);
export function score(p, groups) {
  if (!groups.length) return 1;
  const h = haystack(p); let s = 0;
  for (const g of groups) {
    if (has(h, g.t)) s += 3;
    else if (g.alts.some((a) => has(h, a))) s += 1;
  }
  return s;
}
export function filterProfiles(list, { q = "", skill = "", subject = "", grade = "" }) {
  let out = list;
  if (skill) out = out.filter((p) => (p.skills || []).some((s) => s.toLowerCase() === skill.toLowerCase()));
  if (subject) out = out.filter((p) => (p.subjects || []).some((s) => s.toLowerCase() === subject.toLowerCase()));
  if (grade) out = out.filter((p) => !p.privacy?.hideGrade && p.grade === grade);
  if (q.trim()) {
    const groups = expand(q);
    out = out.map((p) => [p, score(p, groups)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || (b[0].researcher - a[0].researcher)).map(([p]) => p);
  }
  return out;
}
