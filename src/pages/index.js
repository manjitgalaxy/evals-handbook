import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import catalog from '@site/src/data/catalog.json';
import CommunityCards from '@site/src/components/CommunityCards';
import styles from './index.module.css';

const totalLessons = catalog.reduce((n, s) => n + s.lessonCount, 0);

const path = [
  {
    step: '1',
    title: 'Python for testers',
    text: 'Syntax, collections, pytest, Pydantic and calling LLM APIs, compared with Java and JavaScript.',
    to: '/python',
  },
  {
    step: '2',
    title: 'How LLMs and agents work',
    text: 'Tokens, temperature, tool calls, the agent loop, RAG and MCP: the system you are testing.',
    to: '/concepts/llm-fundamentals',
  },
  {
    step: '3',
    title: 'Evals, graders and metrics',
    text: 'Datasets, code graders, LLM-as-a-judge, faithfulness, trajectory evaluation and more.',
    to: '/concepts/evaluation-fundamentals',
  },
  {
    step: '4',
    title: 'Tracing, production and tools',
    text: 'Traces and spans, online evals, red teaming, and tools like LangSmith, Langfuse and RAGAS.',
    to: '/concepts/observability-and-tracing',
  },
];

const lessonParts = [
  ['Definition', 'One plain sentence you can remember.'],
  ['Why it matters', 'Where you meet it when testing.'],
  ['Tester analogy', 'Mapped to Selenium, JUnit or API testing.'],
  ['Example', 'Real code or a real trace.'],
  ['Common mistakes', 'What trips people up.'],
  ['Quiz', 'Check yourself before moving on.'],
];

function Hero() {
  return (
    <header className={styles.hero}>
      <div className="container">
        <p className={styles.eyebrow}>Free course · {totalLessons} lessons</p>
        <Heading as="h1" className={styles.heroTitle}>
          Learn AI, LLM and agent testing
        </Heading>
        <p className={styles.heroText}>
          Short lessons on evals, LLM-as-a-judge, tool calls, tracing, RAG and the tools that run them. Written for
          software testers, starting from zero.
        </p>
        <div className={styles.heroButtons}>
          <Link className="button button--lg button--primary" to="/python">
            Start with Python
          </Link>
          <Link className={`button button--lg ${styles.ghostButton}`} to="/concepts">
            Start AI Testing
          </Link>
        </div>
      </div>
    </header>
  );
}

function SubjectCard({subject}) {
  return (
    <Link to={subject.url} className={styles.card}>
      <span className={styles.cardLabel}>{subject.label}</span>
      <Heading as="h3" className={styles.cardTitle}>
        {subject.title}
      </Heading>
      <p className={styles.cardText}>{subject.tagline}</p>
      <ul className={styles.chips}>
        {subject.sections.slice(0, 5).map((s) => (
          <li key={s.label}>{s.label}</li>
        ))}
        {subject.sections.length > 5 && <li>+{subject.sections.length - 5} more</li>}
      </ul>
      <span className={styles.cardFooter}>
        {subject.lessonCount} lessons <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

export default function Home() {
  return (
    <Layout
      title="Learn AI, LLM and agent testing"
      description="Free lessons on AI and LLM testing for software testers: evals, LLM-as-a-judge, tool calls, tracing, RAG, metrics, and tools like LangSmith, Langfuse and RAGAS.">
      <Hero />
      <main>
        <section className={styles.section}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              Subjects
            </Heading>
            <div className={styles.grid}>
              {catalog.map((s) => (
                <SubjectCard key={s.id} subject={s} />
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.alt}`}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              Suggested learning path
            </Heading>
            <ol className={styles.path}>
              {path.map((p) => (
                <li key={p.step}>
                  <Link to={p.to} className={styles.pathItem}>
                    <span className={styles.pathStep} aria-hidden="true">
                      {p.step}
                    </span>
                    <span>
                      <strong>{p.title}</strong>
                      <span className={styles.pathText}>{p.text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              Every lesson has the same shape
            </Heading>
            <ul className={styles.parts}>
              {lessonParts.map(([title, text]) => (
                <li key={title}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <p className={styles.sample}>
              See one: <Link to="/concepts/evaluation-fundamentals/eval">What is an eval?</Link>
            </p>
          </div>
        </section>

        <section className={`${styles.section} ${styles.alt}`}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              Join the community
            </Heading>
            <p className={styles.sectionLead}>
              Free and open source, written by testers for testers. Learn with others, and help make the course better.
            </p>
            <CommunityCards />
          </div>
        </section>
      </main>
    </Layout>
  );
}
