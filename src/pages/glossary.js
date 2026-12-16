import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import catalog from '@site/src/data/catalog.json';
import styles from './glossary.module.css';

// Every lesson in these subjects is a glossary term. Built from src/data/catalog.json,
// which scripts/scaffold.mjs generates from each lesson's front matter.
const GLOSSARY_SUBJECTS = ['concepts', 'tools', 'benchmarks'];

const sortKey = (title) => title.replace(/^(the|a|an)\s+/i, '').toLowerCase();

const terms = catalog
  .filter((s) => GLOSSARY_SUBJECTS.includes(s.id))
  .flatMap((s) => s.sections.flatMap((sec) => sec.lessons.map((l) => ({...l, subject: s.label}))))
  .sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));

const groups = terms.reduce((acc, term) => {
  const first = sortKey(term.title)[0].toUpperCase();
  const letter = /[A-Z]/.test(first) ? first : '#';
  (acc[letter] ??= []).push(term);
  return acc;
}, {});

const letters = Object.keys(groups).sort((a, b) => (a === '#' ? -1 : b === '#' ? 1 : a.localeCompare(b)));

export default function Glossary() {
  return (
    <Layout title="Glossary" description="A–Z glossary of AI, LLM and agent testing terms, each linked to its lesson.">
      <main className="container margin-vert--lg">
        <Heading as="h1">Glossary</Heading>
        <p className={styles.intro}>
          {terms.length} terms from AI testing, tools and benchmarks, A to Z. Each links to its full lesson.
        </p>
        <nav className={styles.letters} aria-label="Jump to letter">
          {letters.map((l) => (
            <a key={l} href={`#letter-${l}`}>
              {l}
            </a>
          ))}
        </nav>
        {letters.map((letter) => (
          <section key={letter} className={styles.group}>
            <Heading as="h2" id={`letter-${letter}`} className={styles.letter}>
              {letter}
            </Heading>
            <dl className={styles.list}>
              {groups[letter].map((t) => (
                <div key={t.url} className={styles.item}>
                  <dt>
                    <Link to={t.url}>{t.title}</Link>
                    <span className={styles.subject}>{t.subject}</span>
                  </dt>
                  <dd className={t.definition ? undefined : styles.pending}>
                    {t.definition ?? 'Lesson coming soon.'}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </main>
    </Layout>
  );
}
