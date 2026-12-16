import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import CommunityCards from '@site/src/components/CommunityCards';
import styles from './community.module.css';

const ways = [
  ['Fix a mistake', 'Spotted a typo, a wrong fact or broken code? Use the "Edit this page" link at the bottom of any lesson.'],
  ['Write a lesson', 'Lessons marked "soon" in the sidebar are waiting for an author. Pick one and follow the lesson template.'],
  ['Improve an example', 'Better code, a clearer diagram, a real trace or a sharper quiz question all make a lesson stronger.'],
  ['Suggest a topic', 'Missing a concept, tool or benchmark? Open an issue and describe what you would like to learn.'],
  ['Review pull requests', 'Check other contributors’ lessons for accuracy and clarity. Reviews matter as much as writing.'],
  ['Spread the word', 'Share a lesson you liked on LinkedIn or with your team. That is how new learners and contributors find us.'],
];

export default function Community() {
  const {githubRepoUrl, githubBranch} = useDocusaurusContext().siteConfig.customFields;
  const file = (name) => (githubRepoUrl ? `${githubRepoUrl}/blob/${githubBranch}/${name}` : null);
  const contributing = file('CONTRIBUTING.md');
  const conduct = file('CODE_OF_CONDUCT.md');

  return (
    <Layout title="Community" description="Join the AI Testing Concepts community on Discord and help improve the course on GitHub.">
      <header className={styles.header}>
        <div className="container">
          <Heading as="h1">Learn together, build it together</Heading>
          <p className={styles.lead}>
            This course is free and open source. It is written and checked by testers, QA engineers and AI engineers who
            want everyone to learn AI testing properly.
          </p>
        </div>
      </header>

      <main className="container margin-vert--xl">
        <CommunityCards />

        <section className={styles.section}>
          <Heading as="h2" id="contribute">Ways to contribute</Heading>
          <p>You do not need to be an expert. If you learned something here and can explain it more clearly, that is a contribution.</p>
          <ul className={styles.ways}>
            {ways.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <Heading as="h2">How a change gets published</Heading>
          <ol className={styles.steps}>
            <li>Fork the repository on GitHub and create a branch.</li>
            <li>Edit or add a lesson in Markdown. Run the site locally to preview it.</li>
            <li>Open a pull request. An automatic check builds the site and catches broken links.</li>
            <li>A maintainer reviews it for accuracy and clarity, then merges it.</li>
            <li>The site redeploys automatically, and your change is live.</li>
          </ol>
          <p>
            {contributing ? (
              <>
                Full details are in the <Link href={contributing}>contributing guide</Link>. Everyone taking part follows the{' '}
                <Link href={conduct}>code of conduct</Link>.
              </>
            ) : (
              <>The full contributing guide and code of conduct will be linked here once the GitHub repository is public.</>
            )}
          </p>
        </section>
      </main>
    </Layout>
  );
}
