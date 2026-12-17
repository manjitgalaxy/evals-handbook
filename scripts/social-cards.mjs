// Concept cards for social media, built from the lessons themselves.
//
//   npm run social                      -> the posts listed in social/series.json
//   npm run social -- --start=2027-01-04 -> same, with real dates in the plan (first Monday of the series)
//   npm run social -- --all             -> a carousel for every written lesson (no plan)
//
// For each post it writes, to social/out/<NN>-<slug>/:
//   slide-1.png … slide-6.png   1080x1350 carousel slides (Instagram, LinkedIn images)
//   carousel.pdf                the same slides as a PDF (LinkedIn "document" post)
//   linkedin.txt, instagram.txt draft captions
// and social/out/plan.md, the posting calendar. social/out/ is not committed.
//
// Needs src/data/catalog.json and terms.json: run `npm run build` or `npm start` once first.

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import satori from 'satori';
import {Resvg} from '@resvg/resvg-js';
import {PDFDocument} from 'pdf-lib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://evals-handbook.pages.dev';
const SITE_SHORT = 'evals-handbook.pages.dev';
const W = 1080;
const H = 1350;

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);

// ---------------------------------------------------------------------------
// Lessons: url -> {title, definition, subject, file}
// ---------------------------------------------------------------------------
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));
const strip = (name) => name.replace(/^\d+-/, '').replace(/\.mdx?$/, '');
const fileByUrl = {};
for (const subject of fs.readdirSync(path.join(root, 'docs'))) {
  const subjectDir = path.join(root, 'docs', subject);
  if (!fs.statSync(subjectDir).isDirectory()) continue;
  for (const section of fs.readdirSync(subjectDir)) {
    const sectionDir = path.join(subjectDir, section);
    if (!fs.statSync(sectionDir).isDirectory()) continue;
    for (const file of fs.readdirSync(sectionDir)) {
      if (/\.mdx?$/.test(file)) fileByUrl[`/${subject}/${strip(section)}/${strip(file)}`] = path.join(sectionDir, file);
    }
  }
}
const lessons = {};
for (const subject of catalog) {
  for (const section of subject.sections) {
    for (const l of section.lessons) {
      if (l.status === 'written' && fileByUrl[l.url]) {
        lessons[l.url] = {title: l.title, definition: l.definition, subject: subject.label, file: fileByUrl[l.url]};
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Pulling text out of a lesson
// ---------------------------------------------------------------------------
function plain(md) {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1$2')
    .replace(/(^|[\s(])_([^_\s][^_]*)_/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Shorten to at most `max` characters, preferring to end on a full sentence. */
function trim(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (sentenceEnd > max * 0.45) return cut.slice(0, sentenceEnd + 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

function section(body, heading) {
  const m = body.match(new RegExp(`^## ${heading}\\s*\\n([\\s\\S]*?)(?=^## |^<Quiz|(?![\\s\\S]))`, 'm'));
  return m ? m[1] : '';
}

/** The first prose paragraphs of a block (skipping tables, code, lists, diagrams and admonitions). */
function prose(block, max) {
  const paras = block
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^:::[\s\S]*?^:::\s*$/gm, '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(\||-|\*|\d+\.|<|#|!\[)/.test(p));
  let text = '';
  for (const p of paras) {
    text = text ? `${text} ${plain(p)}` : plain(p);
    if (text.length >= max * 0.6) break;
  }
  return trim(text, max);
}

function readLesson(url) {
  const lesson = lessons[url];
  if (!lesson) throw new Error(`No written lesson at ${url}`);
  const raw = fs.readFileSync(lesson.file, 'utf8').replace(/\r\n/g, '\n');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '');
  const tip = body.match(/:::tip\[For testers coming from[^\]]*\]\s*\n([\s\S]*?)\n:::/);
  const mistakesHeading = /^## Common misconceptions/m.test(body) ? 'Common misconceptions' : 'Common mistakes';
  const mistakes = [...section(body, mistakesHeading).matchAll(/^- \*\*(.+?)\*\*\s*(.*)$/gm)].map((m) => ({
    lead: plain(m[1]).replace(/[.:]$/, ''),
    detail: plain(m[2]),
  }));
  return {
    url,
    ...lesson,
    why: prose(section(body, 'Why it matters(?: for testing)?'), 430),
    tip: tip ? trim(plain(tip[1]), 400) : '',
    mistakes: mistakes.slice(0, 3),
    mistakesLabel: mistakesHeading,
  };
}

// ---------------------------------------------------------------------------
// Slides
// ---------------------------------------------------------------------------
const fontDir = path.join(root, 'node_modules/@fontsource/inter/files');
const fonts = ['latin', 'latin-ext', 'greek'].flatMap((subset) =>
  [400, 600, 700].map((weight) => ({
    name: 'Inter',
    weight,
    style: 'normal',
    data: fs.readFileSync(path.join(fontDir, `inter-${subset}-${weight}-normal.woff`)),
  })),
);

// Symbols Inter does not have, replaced on slides (captions keep the originals).
const GLYPHS = {'→': '->', '←': '<-', '≈': '~', '≤': '<=', '≥': '>=', '−': '-', '⚠': '!', '✓': 'yes', '✗': 'no'};
const safe = (t) => (typeof t === 'string' ? t.replace(/[→←≈≤≥−⚠✓✗]/g, (c) => GLYPHS[c]) : t);
const logoSvg = fs.readFileSync(path.join(root, 'static/img/logo.svg'), 'utf8');
const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`;
// The logo reversed for green slides: white tile, green speech bubble, white tick.
const logoOnGreenSvg = logoSvg
  .replace('<rect x="2" y="2" width="60" height="60" rx="14" fill="#237a63"/>', '<rect x="2" y="2" width="60" height="60" rx="14" fill="#ffffff"/>')
  .replace(/(<path d="M14[^"]*" fill=")#ffffff/, '$1#237a63')
  .replace(/(<path d="M23[^"]*" fill="none" stroke=")#237a63/, '$1#ffffff');
if (logoOnGreenSvg === logoSvg) throw new Error('logo.svg changed: update the reversed logo in social-cards.mjs');
const logoOnGreen = `data:image/svg+xml;base64,${Buffer.from(logoOnGreenSvg).toString('base64')}`;

// Inter's Latin subset has no arrow glyph, so the swipe arrow is drawn.
const arrow = (colour) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="${colour}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  ).toString('base64')}`;

const C = {
  green: '#237a63',
  greenDark: '#1b6651',
  light1: '#e4f3ec',
  light2: '#f6faf3',
  text: '#1f2b26',
  muted: '#4a5a53',
  pill: '#dcefe6',
  white: '#ffffff',
};

const el = (type, style, children) => ({type, props: {style, children}});
const row = (style, children) => el('div', {display: 'flex', ...style}, children);
const col = (style, children) => el('div', {display: 'flex', flexDirection: 'column', ...style}, children);
const text = (style, children) => el('div', {display: 'flex', ...style}, safe(children));

function frame({dark, n, total, children}) {
  const fg = dark ? C.white : C.text;
  return col(
    {
      width: W,
      height: H,
      boxSizing: 'border-box',
      padding: '84px 90px 72px',
      justifyContent: 'space-between',
      fontFamily: 'Inter',
      color: fg,
      backgroundColor: dark ? C.green : C.light2,
      backgroundImage: dark ? `linear-gradient(160deg, ${C.green}, ${C.greenDark})` : `linear-gradient(160deg, ${C.light1}, ${C.light2})`,
    },
    [
      row({alignItems: 'center', gap: '18px'}, [
        {type: 'img', props: {src: dark ? logoOnGreen : logo, width: 60, height: 60}},
        text({fontSize: 34, fontWeight: 700, color: dark ? C.white : C.green}, 'Evals Handbook'),
        text({marginLeft: 'auto', fontSize: 28, fontWeight: 600, color: dark ? '#cfeee2' : C.muted}, `${n}/${total}`),
      ]),
      col({flexGrow: 1, justifyContent: 'center', gap: '36px', width: '100%'}, children),
      row({justifyContent: 'space-between', alignItems: 'center', fontSize: 28, color: dark ? '#cfeee2' : C.muted}, [
        text({}, SITE_SHORT),
        n < total
          ? row({alignItems: 'center', gap: '10px', fontWeight: 700, color: dark ? C.white : C.green}, [
              text({}, 'Swipe'),
              {type: 'img', props: {src: arrow(dark ? C.white : C.green), width: 34, height: 34}},
            ])
          : text({fontWeight: 700, color: C.white}, 'Free · open source'),
      ]),
    ],
  );
}

const label = (t, dark) =>
  text(
    {
      alignSelf: 'flex-start',
      padding: '10px 26px',
      borderRadius: '999px',
      backgroundColor: dark ? 'rgba(255,255,255,0.16)' : C.pill,
      color: dark ? C.white : C.greenDark,
      fontSize: 30,
      fontWeight: 600,
    },
    t,
  );
const heading = (t) => text({fontSize: 58, fontWeight: 700, lineHeight: 1.15, letterSpacing: '-1px'}, t);
const body = (t, size = 46) => text({fontSize: size, lineHeight: 1.45, color: C.text}, t);

function slides(p) {
  const list = [];
  const titleSize = p.title.length > 48 ? 76 : p.title.length > 28 ? 92 : 108;
  list.push((n, total) =>
    frame({
      dark: true,
      n,
      total,
      children: [
        label(p.subject, true),
        text({fontSize: titleSize, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-2px'}, p.title),
        text({fontSize: 40, lineHeight: 1.4, color: '#dff3ea'}, 'Explained in one minute, for software testers.'),
      ],
    }),
  );
  list.push((n, total) =>
    frame({n, total, children: [label('In one sentence'), body(p.definition, p.definition.length > 200 ? 50 : 58)]}),
  );
  if (p.why) list.push((n, total) => frame({n, total, children: [label('Why it matters for testing'), body(p.why)]}));
  if (p.tip) {
    list.push((n, total) =>
      frame({n, total, children: [label('Coming from Selenium or JUnit?'), heading('Think of it like this'), body(p.tip, 43)]}),
    );
  }
  if (p.mistakes.length) {
    list.push((n, total) =>
      frame({
        n,
        total,
        children: [
          label(p.mistakesLabel),
          col(
            {gap: '34px'},
            p.mistakes.map((m, i) =>
              row({gap: '26px', alignItems: 'flex-start'}, [
                text(
                  {
                    width: 64,
                    height: 64,
                    flexShrink: 0,
                    borderRadius: '999px',
                    backgroundColor: C.green,
                    color: C.white,
                    fontSize: 34,
                    fontWeight: 700,
                    alignItems: 'center',
                    justifyContent: 'center',
                  },
                  String(i + 1),
                ),
                text({fontSize: 42, lineHeight: 1.35, fontWeight: 600, color: C.text, flexShrink: 1}, m.lead),
              ]),
            ),
          ),
        ],
      }),
    );
  }
  list.push((n, total) =>
    frame({
      dark: true,
      n,
      total,
      children: [
        label('Learn it properly', true),
        text({fontSize: 80, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-1.5px'}, 'The full lesson is free'),
        text({fontSize: 40, lineHeight: 1.45, color: '#dff3ea'}, 'Examples you can run, the common mistakes in detail, and a short quiz.'),
        text({fontSize: 36, fontWeight: 600, lineHeight: 1.4, color: C.white}, `${SITE_SHORT}${p.url}`),
      ],
    }),
  );
  return list;
}

async function renderPng(node) {
  const svg = await satori(node, {width: W, height: H, fonts});
  return new Resvg(svg, {fitTo: {mode: 'width', value: W}}).render().asPng();
}

// ---------------------------------------------------------------------------
// Captions
// ---------------------------------------------------------------------------
const HASHTAGS_LI = '#SoftwareTesting #AITesting #LLM #QA #TestAutomation';
const HASHTAGS_IG =
  '#softwaretesting #aitesting #qa #testautomation #llm #aiagents #machinelearning #qualityassurance #sdet #techlearning';

function firstSentence(t) {
  const m = t.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : t).trim();
}

/** A mistake as one sentence: the bold lead-in sometimes continues straight into the detail ("Vague criteria like ..."). */
function mistakeSentence(m) {
  const detail = firstSentence(m.detail);
  if (!detail) return /[.!?]["')]?$/.test(m.lead) ? m.lead : `${m.lead}.`;
  const continues = /^[a-z(,;]/.test(detail) || /[.!?]["')]$/.test(m.lead);
  const sentence = continues ? `${m.lead} ${detail}` : `${m.lead}. ${detail}`;
  return /[.!?]["')]?$/.test(sentence) ? sentence : `${sentence}.`;
}

function linkedin(p, week) {
  const parts = [
    `${p.title}, explained for software testers.`,
    p.definition,
    p.why && `Why it matters: ${trim(p.why, 280)}`,
    p.tip && `If you come from Selenium or JUnit: ${trim(p.tip, 240)}`,
    p.mistakes[0] && `${p.mistakesLabel === 'Common misconceptions' ? 'Common misconception' : 'Common mistake'}: ${mistakeSentence(p.mistakes[0])}`,
    `Full lesson, free, with examples and a quiz:\n${SITE}${p.url}`,
    week ? `Part of the series "${week}".` : null,
    HASHTAGS_LI,
  ];
  return parts.filter(Boolean).join('\n\n') + '\n';
}

function instagram(p) {
  const parts = [
    `${p.title}: what testers need to know. Swipe through.`,
    p.definition,
    p.mistakes[0] && `${p.mistakesLabel === 'Common misconceptions' ? 'A common misconception' : 'A common mistake'}: ${mistakeSentence(p.mistakes[0])}`,
    'Free lesson with examples and a quiz: link in bio (Evals Handbook).',
    HASHTAGS_IG,
  ];
  return parts.filter(Boolean).join('\n\n') + '\n';
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
const outDir = path.join(root, 'social/out');
fs.rmSync(outDir, {recursive: true, force: true});

const series = JSON.parse(fs.readFileSync(path.join(root, 'social/series.json'), 'utf8'));
const posts = args.all
  ? Object.keys(lessons).map((url) => ({url, week: null, weekNo: null, day: null}))
  : series.weeks.flatMap((w, wi) => w.lessons.map((url, li) => ({url, week: w.theme, weekNo: wi + 1, day: series.postsPerWeek[li]})));

const DAY_OFFSET = {Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6};
const start = typeof args.start === 'string' ? new Date(`${args.start}T00:00:00Z`) : null;
if (start && Number.isNaN(start.getTime())) throw new Error(`Bad --start date: ${args.start}`);

const started = Date.now();
const planRows = [];
for (const [i, post] of posts.entries()) {
  const p = readLesson(post.url);
  const folder = `${String(i + 1).padStart(2, '0')}-${post.url.split('/').pop()}`;
  const dir = path.join(outDir, folder);
  fs.mkdirSync(dir, {recursive: true});

  const makers = slides(p);
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${p.title} | Evals Handbook`);
  for (const [j, make] of makers.entries()) {
    const png = await renderPng(make(j + 1, makers.length));
    fs.writeFileSync(path.join(dir, `slide-${j + 1}.png`), png);
    const image = await pdf.embedPng(png);
    pdf.addPage([W, H]).drawImage(image, {x: 0, y: 0, width: W, height: H});
  }
  fs.writeFileSync(path.join(dir, 'carousel.pdf'), await pdf.save());
  fs.writeFileSync(path.join(dir, 'linkedin.txt'), linkedin(p, post.week));
  fs.writeFileSync(path.join(dir, 'instagram.txt'), instagram(p));

  let date = '';
  if (start && post.weekNo) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + (post.weekNo - 1) * 7 + DAY_OFFSET[post.day]);
    date = d.toISOString().slice(0, 10);
  }
  planRows.push({n: i + 1, ...post, date, title: p.title, folder, slides: makers.length});
}

if (!args.all) {
  const lines = [
    `# ${series.title}`,
    '',
    `${posts.length} posts: ${series.weeks.length} weeks, ${series.postsPerWeek.join(' / ')}. Each post is one concept, linking to its free lesson.`,
    start ? '' : 'Run `npm run social -- --start=YYYY-MM-DD` (a Monday) to fill in dates.',
    '',
    '| # | Week | Day | Date | Concept | Theme | Folder |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...planRows.map((r) => `| ${r.n} | ${r.weekNo} | ${r.day} | ${r.date || '–'} | [${r.title}](${SITE}${r.url}) | ${r.week} | \`${r.folder}\` |`),
    '',
    '## How to post',
    '',
    '- **LinkedIn:** create a post, choose "Add a document", upload `carousel.pdf`, give it the concept name as the document title, and paste `linkedin.txt` as the text. The link in the text stays clickable.',
    '- **Instagram:** create a carousel with `slide-1.png` to the last slide (1080×1350, the 4:5 portrait size), paste `instagram.txt`, and put the site link (or that day\'s lesson link) in your bio.',
    '- **Read every caption before posting.** They are drafted from the lesson text and are a starting point, not final copy.',
    '- **Reply to comments** with the lesson link or a link to the Discord server; questions often make good future posts.',
    '',
  ];
  fs.writeFileSync(path.join(outDir, 'plan.md'), lines.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n'));
}
console.log(`[social] ${posts.length} posts in ${((Date.now() - started) / 1000).toFixed(1)} s -> social/out/`);
