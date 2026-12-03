# Buildemics Student Directory

A public, searchable directory of Buildemics students. A student signs in, gives consent, uploads a resume or describes projects, AI drafts a profile card, they edit it, publish it, and it appears in a directory that people and AI search engines can read.

Take-home assignment for the Buildemics Tech Intern role. All sample students are fictional.

## The flow

1. **Sign in** (email and password, or open signup). Demo student: `student@buildemics-demo.test` / `demo1234`. Demo admin: `admin@buildemics-demo.test` / `demo1234`.
2. **Consent** at `/profile`: "Show my profile in the Buildemics public directory." Nothing is public without it. Turning it off hides the profile at once.
3. **Upload** a PDF resume and/or write projects in plain words.
4. **Build my card**: an LLM (Gemini, when `GEMINI_API_KEY` is set) or the built-in rule-based parser (fallback) drafts name, school, grade, headline, skills, research, projects and links.
5. **Review and edit** every field. Per-field privacy: hide school, hide grade, show email (off by default).
6. **Publish**. The card shows in the directory and opens to `/students/<slug>`.
7. **Browse** without login: free-text search ("students who did climate research"), plus skill, subject and grade filters.

Admins flip the **Buildemics Researcher** flag at `/admin`. Flagged students get a badge and are always shown first.

## Making it readable by AI search

- Server-rendered profile pages with clean URLs (`/students/anika-rao`)
- schema.org `Person` JSON-LD on every profile, `ItemList` JSON-LD on the directory
- `/sitemap.xml` built from published profiles only
- `/llms.txt` (index with one line per student) and `/llms-full.txt` (full text of every public profile)
- `robots.txt` explicitly allows GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Google-Extended, ClaudeBot
- Canonical URLs, per-profile titles and descriptions, Open Graph image per profile (`/students/<slug>/opengraph-image`)
- Private fields (hidden school/grade, email) are removed in one function (`publicView`) used by every public surface, so they cannot leak into JSON-LD, llms.txt or the sitemap
- Profiles that are unpublished or without consent return 404 and are excluded everywhere

## Stack

Next.js 14 (App Router, server components), plain CSS, Inter, `unpdf` for PDF text. No database server: profiles are one JSON document behind `lib/store.js`, stored in Upstash/Vercel KV over REST when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set, otherwise in a temp file (demo mode, can reset on restart).

## Run it

```
npm install
npm run dev
```

Optional env: `GEMINI_API_KEY`, `GEMINI_MODEL`, `SESSION_SECRET`, `ADMIN_EMAILS`, `SITE_URL`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`.

## Honest limits

- Search is lexical with a small concept map (climate also finds monsoon, rainfall, environment). It is not embedding-based semantic search.
- Without an LLM key the card comes from a rule-based parser. It handles clean resumes well, messy ones less so, which is why every field is editable before publishing.
- Auth is simple (scrypt-hashed passwords, signed cookie). No email verification or password reset yet.
- Storage in demo mode is temporary. Production would use Postgres with Prisma.

## What I would build next with one more week

1. Postgres + Prisma, real email verification, and Google sign-in.
2. Embedding-based semantic search with a "why this matched" line.
3. Mentor-verified research entries so the Researcher badge comes from data, not a flag.
4. Eval set of 30 messy resumes to measure card accuracy, and a diff view of what the AI changed.
5. Parent/guardian consent step for students under 18.
