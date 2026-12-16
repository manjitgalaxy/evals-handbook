# Contributing to AI Testing Concepts

Thank you for helping! This course gets better every time someone fixes a mistake, explains a concept more clearly, or writes a lesson that was missing.

You don't need to be an expert. If you have tested an LLM app, built an eval or untangled a confusing trace, you know something worth sharing.

- [Ways to contribute](#ways-to-contribute)
- [Set up your machine](#set-up-your-machine)
- [Writing a lesson](#writing-a-lesson)
- [Style guide](#style-guide)
- [Accuracy rules](#accuracy-rules)
- [Pull request process](#pull-request-process)
- [Adding or reorganising lessons](#adding-or-reorganising-lessons)

---

## Ways to contribute

| You want to… | Do this |
| --- | --- |
| Fix a typo, wrong fact or broken code | Click **Edit this page** at the bottom of the lesson. GitHub opens an editor and helps you open a pull request, with no setup needed. |
| Write a lesson marked "soon" | Open a **Claim a lesson** issue first, so two people don't write the same one. Then follow [Writing a lesson](#writing-a-lesson). |
| Suggest a new concept, tool, benchmark or use case | Open a **Suggest a topic** issue. |
| Share a use case from your work | Open a **Suggest a topic** issue describing the feature, what you tested and the bugs you found (leave out anything confidential). |
| Report something wrong without fixing it | Open a **Report a content error** issue. |
| Review | Read open pull requests. Comment on accuracy, clarity and whether the code runs. |

Small, focused pull requests are reviewed fastest. One lesson per pull request is ideal.

## Set up your machine

You need [Node.js](https://nodejs.org/) 20+ and Git.

```bash
# 1. Fork the repo on GitHub, then clone your fork
git clone https://github.com/<you>/evals-handbook.git
cd evals-handbook

# 2. Install and start
npm install
npm start          # http://localhost:3000

# 3. Work on a branch
git checkout -b lesson/llm-as-a-judge
```

The dev server reloads as you save. Before opening a pull request, run `npm run build`. It catches broken links and MDX errors, and it is the same check CI runs.

## Writing a lesson

1. Find the placeholder file. Lessons live in `docs/<subject>/<NN-section>/<NN-lesson>.mdx`, for example `docs/concepts/07-grading-methods/10-llm-as-a-judge.mdx`.
2. Replace its contents with [`templates/lesson-template.mdx`](templates/lesson-template.mdx). **Keep the file name**, because the outline uses it.
3. Fill in every section of the template:
   - **Front matter:** `title`, `description` (under 160 characters, used for search and link previews), `definition` (one sentence, shown in the Glossary), `difficulty`, `tags`.
   - `<Definition>`: one plain sentence.
   - **Why it matters for testing**
   - **Tester analogy:** map it to Selenium, JUnit, TestNG, Postman or API testing, and say where the analogy breaks.
   - **Example:** runnable code, a real trace, or a worked table.
   - **Common mistakes**
   - **Related concepts:** links to other lessons.
   - `<Quiz>`: 2 to 4 questions, each with an explanation.
   - **Use case pages** follow a different shape. Copy the structure of an existing one (for example [`docs/use-cases/03-custom-llm-calls/01-customer-profile-summary.mdx`](docs/use-cases/03-custom-llm-calls/01-customer-profile-summary.mdx)): the system, what can go wrong, a test-areas table, example tests, tools by purpose, and production bugs.
4. Make sure the front matter has no `status: placeholder` or `sidebar_class_name` lines. They show the "soon" badge.
5. Preview it locally, then open a pull request.

A finished example to copy from: [`docs/concepts/05-evaluation-fundamentals/01-eval.mdx`](docs/concepts/05-evaluation-fundamentals/01-eval.mdx).

### Components you can use

Available in every `.mdx` file without an import:

```mdx
<Definition term="Faithfulness">
  Whether every claim in an answer is supported by the retrieved context.
</Definition>

<Quiz questions={[
  {q: 'Question?', options: ['A', 'B', 'C'], answer: 1, explain: 'Why B is right.'},
]} />
```

Callout boxes use Docusaurus admonitions:

```mdx
:::tip[For testers coming from Selenium / JUnit]
...
:::

:::warning
...
:::
```

Diagrams use [Mermaid](https://mermaid.js.org/) in a ` ```mermaid ` code block. Prefer `flowchart TD` (top to bottom) so diagrams stay readable on phones.

### Links and images

- Link to other lessons with absolute URLs **without** number prefixes: `/concepts/grading-methods/llm-as-a-judge`. The build fails on broken links, so you will know if a link is wrong.
- Put images in `static/img/lessons/<subject>/` and reference them as `/img/lessons/<subject>/name.png`. Always write meaningful alt text.

## Style guide

**Audience:** a tester who knows test automation (Selenium, JUnit, API testing) but has no machine-learning background.

- **Plain language.** Short sentences. Explain every term the first time, or link to its lesson.
- **Concrete before abstract.** Show an example early.
- **One concept per page.** If a section grows into a second concept, suggest a new lesson instead.
- **Length:** usually 500 to 1,200 words. Long enough to be useful, short enough to finish in one sitting.
- **Second person, friendly and direct:** "you", not "the user" or "one".
- **Neutral about vendors.** Explain what a tool does and when it fits. No marketing language, no "best tool" claims.
- **Inclusive examples.** Use generic, realistic scenarios (support bots, booking agents, document Q&A) and diverse names.
- Spelling can be British or American, but keep one style within a page.

**Code examples**

- Must run as shown with Python 3.12+ (or say clearly what is left out, for example `# your agent here`).
- Never include real API keys. Read them from environment variables.
- Keep them short. Show the idea, not a whole framework.
- Pin to current, documented APIs, and mention the library version when it matters.

## Accuracy rules

People will learn from and share this content, so correctness comes first.

1. **Check facts against primary sources:** official documentation, the original paper or the benchmark's own site. Add them under a **Further reading** heading.
2. **Tools pages need `last_verified: YYYY-MM-DD`** in the front matter, set to the date you checked them. Tools change fast. When you update a tools page, update the date.
3. **No copied text.** Write explanations in your own words. Short quotes are fine if marked and attributed.
4. **Mark uncertainty.** If something is disputed or depends on the setup, say so.
5. **AI-assisted writing is welcome, but you are the author.** If you use an AI assistant, you must check every fact, run every code example and edit the result into the course's style. Reviewers will ask about anything that looks unverified.

## Pull request process

1. Open the pull request against `main` and fill in the template checklist.
2. **CI** builds the whole site. It must pass. Most failures are broken links or MDX syntax errors, and the log says which file.
3. **Cloudflare Pages** posts a preview link. Click through your lesson on it.
4. A maintainer reviews for accuracy, clarity and style. Expect a few suggestions. That's normal and not a judgement on you.
5. Once approved, a maintainer merges it, and the live site updates within minutes.

Commit messages: short and imperative, for example `Add lesson: LLM-as-a-judge` or `Fix faithfulness formula`.

## Adding or reorganising lessons

The left-panel structure comes from [`scripts/outline.mjs`](scripts/outline.mjs).

- **New lesson:** add its title to the right section in the outline, then run `npm run outline`. A placeholder file appears in the right folder.
- **Reorder:** change the order in the outline and run `npm run outline`. Files are renumbered, and their content is kept.
- **Rename a title only:** change the lesson's `title` front matter. To change its URL too, give the outline item an explicit slug (`{title: '…', slug: '…'}`), and mention it in the pull request, because old links will break.
- **New section or subject:** propose it in an issue first, so it fits the overall structure.

## Questions?

Ask in a GitHub issue or on our Discord server (the invite link is on the site's Community page). Welcome aboard!
