# CLAUDE.md

Guidance for Claude Code (and any AI assistant) working in this repository. Human contributors should read [CONTRIBUTING.md](CONTRIBUTING.md) first; this file adds the conventions an assistant needs to produce lessons that match the rest of the course.

## What this project is

**Evals Handbook** is a free, open-source course on testing LLM apps, RAG pipelines and AI agents, written for software testers with no machine-learning background. It is a static [Docusaurus 3](https://docusaurus.io/) site (React 19 + MDX) deployed to Cloudflare Pages.

## Commands

```bash
npm install        # Node.js 20+ (CI uses 22)
npm start          # dev server on http://localhost:3000, hot reload
npm run build      # production build: fails on broken links and MDX errors; run before every PR
npm run serve      # preview ./build
npm run outline    # regenerate folders and placeholders from scripts/outline.mjs
npm run social     # social-media carousels and captions into social/out/ (see social/README.md)
```

`prestart` and `prebuild` run `scripts/scaffold.mjs` and `scripts/build-assets.mjs` automatically (`prebuild` also renders the link-preview images, about 30 s).

## Layout

| Path | Purpose |
| --- | --- |
| `docs/<subject>/<NN-section>/<NN-lesson>.mdx` | Lessons. Subjects: `python`, `concepts` (shown as "AI Testing"), `use-cases`, `tools`, `benchmarks` |
| `scripts/outline.mjs` | The course outline: single source of truth for sections and lesson titles |
| `scripts/scaffold.mjs` | Creates folders, `_category_.json` and placeholder lessons from the outline; never overwrites a written lesson |
| `scripts/build-assets.mjs` | From the catalog: `src/data/terms.json` (definitions for link tooltips) and, with `--images`, a 1200×630 preview image per lesson plus the site card (Satori + resvg, Inter font) |
| `scripts/social-cards.mjs`, `social/` | Concept-card carousels (1080×1350 PNGs + PDF) and draft captions built from lessons; `social/series.json` is the posting series |
| `templates/lesson-template.mdx` | Starting point for a new lesson |
| `src/components/` | `Definition` and `Quiz` (available in every `.mdx` file via `src/theme/MDXComponents.js`, which also wraps tables in a scroll box and gives links to other lessons a definition tooltip via `TermLink`), `Progress` ("Mark as done", stored in `localStorage`), plus `CommunityCards` and icons used by pages |
| `src/theme/` | Small swizzled overrides: sidebar and doc root, `DocItem/Metadata` (per-lesson preview image), `DocItem/Footer` (Mark as done), `DocSidebarItem/Link` (done ticks) |
| `docusaurus.config.js` | Site settings; GitHub, Discord and site URL constants are at the top |

Generated, not committed: `src/data/catalog.json`, `src/data/terms.json`, `static/img/og/`, `static/img/social-card.png`, `social/out/`, `docs/*/index.mdx`, `build/`, `.docusaurus/`.

## How URLs work

- Each subject is its own docs plugin instance with `routeBasePath` equal to its id.
- Number prefixes are stripped: `docs/concepts/07-grading-methods/10-llm-as-a-judge.mdx` → `/concepts/grading-methods/llm-as-a-judge`.
- A title that starts with a digit needs an explicit `slug` in the outline.
- Note the tools section slug: `/tools/tracing-and-eval-platforms/...` (not `observability-and-tracing`, which is a concepts section).
- `onBrokenLinks: 'throw'`: a wrong internal link fails the build. Always link with absolute, prefix-free URLs.

## Writing a lesson

A lesson is a placeholder until written. Placeholders carry `status: placeholder` and `sidebar_class_name: lesson-placeholder` in their front matter; **remove both** when you write the lesson. Keep the file name.

### Front matter

```yaml
---
title: "Concept name"
description: "One sentence, under ~160 characters."
definition: "One-sentence definition (also used by the Glossary)."
difficulty: beginner        # beginner | intermediate | advanced
tags: [grading, graders]
last_verified: 2026-12-16   # required on Tools pages only
---
```

### Body, in this order

1. `<Definition term="...">` with one plain sentence.
2. `## Why it matters for testing`
3. Explanation sections with tables, short code and, where useful, a `mermaid` `flowchart` (labels in quotes; `<br/>` is allowed inside quoted labels).
4. `:::tip[For testers coming from Selenium / JUnit / API testing]` mapping the idea to familiar testing practice.
5. `## Common mistakes` (bold lead-in per bullet).
6. `## Related concepts` with 3–4 absolute links.
7. `<Quiz questions={[...]} />` with 2–3 questions. Use double-quoted strings; `answer` is a zero-based index; every question has an `explain`.

Use-case pages follow a different shape; copy an existing one in `docs/use-cases/`.

### Example vocabulary (keep it consistent)

All examples use one generic online shop. Do not use real companies or domain-specific settings.

- Orders `ORD-1042` (shipped, £42.50), `ORD-2210` (delivered, lamp `LAMP-7`, £19.99), `ORD-3307` (sale item, £240, belongs to another customer); customers `C-1` and `C-20931`.
- Policy: 30-day returns; sale items are final sale unless faulty; refunds over £100 need approval.
- Tools: `get_order`, `check_return_eligibility`, `create_return`, `update_order`, `issue_refund`, `request_refund_approval`, `notify_customer`, `escalate_to_human`.
- Test helpers: `FakeShop` (in-memory fake tools that record `calls`), `ToolCalls` (assertion helper).
- Models: `claude-sonnet-5-5` (system), `claude-haiku-5-5` (cheap judge or router).

### MDX pitfalls (these break the build)

- A bare `{` or `}` in prose is parsed as JavaScript. Wrap it in backticks, or keep it inside a code fence.
- A `<` followed by a digit or space in prose can break parsing. Write "under 2 s" or "below 0.2" instead of "< 2 s".
- Quiz strings: prefer double quotes and escape inner double quotes.

## Accuracy rules for code and numbers

- Every Python example must run as shown with Python 3.12+, or clearly use an injected helper (`agent`, `make_agent`, `client`) that the text explains.
- If a comment claims printed output (`# 0.75`), **run the code and check it**. This repo has caught several wrong claimed outputs this way.
- Never include real API keys; read keys from environment variables.
- Tools and benchmark pages: check facts against official docs or papers, add a **Further reading** section, and set `last_verified`.
- Stay vendor-neutral: explain what a tool does and when it fits, with no "best tool" claims.

## Before opening a pull request

1. `npm run build` passes.
2. Run any changed Python examples and confirm claimed outputs.
3. Preview the page: diagrams render, tables don't overflow, the quiz works. Links in running text are underlined on purpose (accessibility); don't remove that.
4. One lesson (or one focused change) per pull request; commit messages short and imperative, such as `Add lesson: LLM-as-a-judge`.

## Things not to change without a maintainer's agreement

- The colour palette and theme in `src/css/` (the light sage theme was chosen deliberately).
- The outline structure (new sections or subjects): propose in an issue first.
- URLs of existing lessons (they may already be shared).
