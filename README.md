# Evals Handbook

**A free, open-source course on testing AI: LLM apps, RAG pipelines and AI agents.** Written for software testers and QA engineers, starting from zero.

Short, one-concept-per-page lessons in the style of w3schools: evals, benchmarks, metrics, graders, LLM-as-a-judge, tool calls, tracing and spans, RAG metrics, red teaming, and tools like LangSmith, LangGraph, Langfuse and RAGAS. Plus worked use cases showing what to test in real AI features, and a Python track for testers coming from Java or JavaScript.

> 🌱 **The course is young and growing.** Many lessons are still marked "soon". Pick one and write it! See [How to contribute](#how-to-contribute).

**Website:** [evals-handbook.pages.dev](https://evals-handbook.pages.dev) · **Repository:** [github.com/manjitgalaxy/evals-handbook](https://github.com/manjitgalaxy/evals-handbook)

**Community:** [Join the Discord server](https://discord.gg/U62YdxHjBx)

---

## What's inside

| Subject | What it covers |
| --- | --- |
| **Python** | Just enough Python for AI testing: collections, pytest, Pydantic, async, pandas, and calling LLM APIs |
| **AI Testing** | LLM fundamentals, agents and tool calling, RAG, eval design, datasets, grading methods, a metrics catalog, testing in code, tracing, production monitoring, safety and red teaming, LLMOps |
| **Use Cases** | Real AI features and how to test them: support chatbot, customer profile summary, review summary, ticket classifier, returns email pipeline, invoice extraction, order management agent, and a catalogue of production bugs |
| **Tools** | LangChain, LangGraph, LangSmith, Langfuse, RAGAS, DeepEval, promptfoo, Phoenix, Braintrust, Inspect and more |
| **Benchmarks** | MMLU, GPQA, SWE-bench, τ-bench, BFCL, GAIA, LMArena and others: what they measure and their limits |
| **Glossary** | Every term A–Z, each linked to its lesson |

Every lesson has the same shape: a one-line **definition**, **why it matters** for testing, an **analogy** for testers, a worked **example**, **common mistakes**, and a short **quiz**.

## How to contribute

Contributions of every size are welcome, from fixing a typo to writing a whole section.

- **Fix something:** click **Edit this page** at the bottom of any lesson.
- **Write a lesson:** pick one marked "soon", open a *Claim a lesson* issue so nobody else starts the same one, then follow the [lesson template](templates/lesson-template.mdx).
- **Suggest a topic:** open a *Suggest a topic* issue.
- **Review:** read open pull requests and check facts and clarity.

Read **[CONTRIBUTING.md](CONTRIBUTING.md)** for setup, the writing style guide and the review process. Everyone taking part follows the **[Code of Conduct](CODE_OF_CONDUCT.md)**.

## Run it locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/manjitgalaxy/evals-handbook.git
cd evals-handbook
npm install
npm start          # http://localhost:3000, reloads as you edit
```

Other commands:

```bash
npm run build      # production build into ./build (fails on broken links)
npm run serve      # preview the production build
npm run outline    # sync folders and placeholders with scripts/outline.mjs
```

## Project structure

| Path | What it is |
| --- | --- |
| `docs/<subject>/` | The lessons, one `.mdx` file each. Subjects: `python`, `concepts` (AI Testing), `use-cases`, `tools`, `benchmarks`. |
| `scripts/outline.mjs` | **The course outline**: subjects, sections and lesson titles. Edit it to add, rename or reorder lessons. |
| `scripts/scaffold.mjs` | Turns the outline into folders, sidebar categories and placeholder lessons. Never overwrites a written lesson. Runs automatically before `start` and `build`. |
| `scripts/social-cards.mjs`, `social/` | Social-media carousels and draft captions built from the lessons (`npm run social`; see `social/README.md`). |
| `scripts/build-assets.mjs` | Builds the definition list used by link tooltips and, during `build`, the link-preview images (one per lesson). |
| `templates/lesson-template.mdx` | Copy this when writing a lesson. |
| `src/components/` | `Definition`, `Quiz` and other components, usable in any lesson without an import. |
| `src/pages/` | Home, Glossary and Community pages. |
| `src/theme/` | Small overrides of Docusaurus's built-in components. |
| `docusaurus.config.js` | Site settings, including the GitHub and Discord links at the top. |
| `CLAUDE.md` | Conventions for AI coding assistants (Claude Code and others) working in this repo. |

Generated at build time and not committed: `src/data/catalog.json`, `src/data/terms.json`, the preview images in `static/img/og/` and `static/img/social-card.png`, and each subject's `docs/<subject>/index.mdx`.

Built with [Docusaurus 3](https://docusaurus.io/) (React + MDX).

## Deployment

The site is static and deploys to **Cloudflare Pages**:

- Build command: `npm run build`
- Output directory: `build`
- Node version: 22, pinned in `.node-version`

Every push to `main` deploys the live site, and every pull request gets its own preview URL.

## Licence

- **Lesson content** (everything in `docs/` and `templates/`): [Creative Commons Attribution 4.0 (CC BY 4.0)](LICENSE-CONTENT.md). Share and adapt freely, with credit.
- **Code** (everything else): [MIT](LICENSE).

By contributing, you agree that your contribution is released under these licences.
