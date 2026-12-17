// Generates assets derived from the lesson catalog (src/data/catalog.json, written by scaffold.mjs).
//
//   node scripts/build-assets.mjs          -> src/data/terms.json only (fast; used by `npm start`)
//   node scripts/build-assets.mjs --images -> also the link-preview images (used by `npm run build`):
//        static/img/social-card.png              site-wide 1200x630 card
//        static/img/og/<lesson path>.png         one 1200x630 card per written lesson
//
// All outputs are generated, not committed (see .gitignore).

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));

// ---------------------------------------------------------------------------
// 1. terms.json: url -> {title, definition}, for definition tooltips on lesson links
// ---------------------------------------------------------------------------
const terms = {};
const lessons = [];
for (const subject of catalog) {
  for (const section of subject.sections) {
    for (const lesson of section.lessons) {
      if (lesson.status !== 'written') continue;
      lessons.push({...lesson, subject: subject.label, section: section.label});
      if (lesson.definition) terms[lesson.url] = {title: lesson.title, definition: lesson.definition};
    }
  }
}
fs.writeFileSync(path.join(root, 'src/data/terms.json'), JSON.stringify(terms));
console.log(`[build-assets] terms.json: ${Object.keys(terms).length} definitions`);

if (!process.argv.includes('--images')) process.exit(0);

// ---------------------------------------------------------------------------
// 2. Link-preview images
// ---------------------------------------------------------------------------
const {default: satori} = await import('satori');
const {Resvg} = await import('@resvg/resvg-js');

const fontDir = path.join(root, 'node_modules/@fontsource/inter/files');
const font = (weight) => ({
  name: 'Inter',
  weight,
  style: 'normal',
  data: fs.readFileSync(path.join(fontDir, `inter-latin-${weight}-normal.woff`)),
});
const fonts = [font(400), font(600), font(700)];

const logoSvg = fs.readFileSync(path.join(root, 'static/img/logo.svg'), 'utf8');
const logoUri = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`;

const C = {
  bgFrom: '#e4f3ec',
  bgTo: '#f6faf3',
  primary: '#237a63',
  text: '#1f2b26',
  muted: '#4a5a53',
  pill: '#dcefe6',
  pillText: '#1b6651',
};

const h = (type, style, children) => ({type, props: {style, children}});

function clip(text, max) {
  if (!text || text.length <= max) return text || '';
  return `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`;
}

function card({kicker, title, body}) {
  const titleSize = title.length > 60 ? 52 : title.length > 36 ? 62 : 72;
  return h(
    'div',
    {
      width: 1200,
      height: 630,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      backgroundImage: `linear-gradient(135deg, ${C.bgFrom}, ${C.bgTo})`,
      fontFamily: 'Inter',
      color: C.text,
    },
    [
      h('div', {display: 'flex', alignItems: 'center', gap: '18px'}, [
        {type: 'img', props: {src: logoUri, width: 64, height: 64}},
        h('div', {fontSize: 34, fontWeight: 700, color: C.primary}, 'Evals Handbook'),
        kicker
          ? h(
              'div',
              {
                marginLeft: 'auto',
                padding: '8px 22px',
                borderRadius: '999px',
                backgroundColor: C.pill,
                color: C.pillText,
                fontSize: 26,
                fontWeight: 600,
              },
              kicker,
            )
          : null,
      ].filter(Boolean)),
      h('div', {display: 'flex', flexDirection: 'column', gap: '24px', width: '100%'}, [
        h('div', {fontSize: titleSize, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-1px'}, title),
        body ? h('div', {fontSize: 30, lineHeight: 1.4, color: C.muted}, body) : null,
      ].filter(Boolean)),
      h(
        'div',
        {display: 'flex', justifyContent: 'space-between', fontSize: 24, color: C.muted},
        [h('div', {}, 'Free course on testing LLM apps and AI agents'), h('div', {fontWeight: 600, color: C.primary}, 'evals-handbook.pages.dev')],
      ),
    ],
  );
}

async function render(node, outFile) {
  const svg = await satori(node, {width: 1200, height: 630, fonts});
  const png = new Resvg(svg, {fitTo: {mode: 'width', value: 1200}}).render().asPng();
  fs.mkdirSync(path.dirname(outFile), {recursive: true});
  fs.writeFileSync(outFile, png);
}

const started = Date.now();
await render(
  card({
    title: 'Learn AI, LLM and agent testing',
    body: 'Short, free lessons on evals, LLM-as-a-judge, tool calls, tracing, RAG and the tools that run them. Written for software testers.',
  }),
  path.join(root, 'static/img/social-card.png'),
);

const ogDir = path.join(root, 'static/img/og');
fs.rmSync(ogDir, {recursive: true, force: true});
for (const lesson of lessons) {
  await render(
    card({kicker: lesson.subject, title: lesson.title, body: clip(lesson.definition, 190)}),
    path.join(ogDir, `${lesson.url.replace(/^\//, '')}.png`),
  );
}
console.log(`[build-assets] ${lessons.length + 1} preview images in ${((Date.now() - started) / 1000).toFixed(1)} s`);
