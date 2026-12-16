import React from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import {DiscordIcon, GitHubIcon} from '@site/src/components/Icons';
import styles from './styles.module.css';

/** "Join our Discord" and "Contribute on GitHub" cards. Links come from docusaurus.config.js. */
export default function CommunityCards() {
  const {discordInviteUrl, githubRepoUrl} = useDocusaurusContext().siteConfig.customFields;

  return (
    <div className={styles.cards}>
      <div className={`${styles.card} ${styles.discord}`}>
        <span className={styles.icon}>
          <DiscordIcon width="26" height="26" />
        </span>
        <Heading as="h3" className={styles.title}>
          Join our Discord
        </Heading>
        <p className={styles.text}>
          Ask questions, share what you are testing, get feedback on your evals and hear about new lessons first.
        </p>
        {discordInviteUrl ? (
          <Link className={`button button--primary ${styles.button}`} href={discordInviteUrl}>
            Join the Discord server
          </Link>
        ) : (
          <button type="button" className={`button button--secondary ${styles.button}`} disabled>
            Invite link coming soon
          </button>
        )}
      </div>

      <div className={`${styles.card} ${styles.github}`}>
        <span className={styles.icon}>
          <GitHubIcon width="26" height="26" />
        </span>
        <Heading as="h3" className={styles.title}>
          Contribute on GitHub
        </Heading>
        <p className={styles.text}>
          Fix a mistake, write a lesson, add an example or suggest a topic. The whole course is open source, and every
          lesson has an "Edit this page" link.
        </p>
        {githubRepoUrl ? (
          <Link className={`button button--primary button--outline ${styles.button}`} href={githubRepoUrl}>
            Open the repository
          </Link>
        ) : (
          <Link className={`button button--primary button--outline ${styles.button}`} to="/community#contribute">
            How to contribute
          </Link>
        )}
      </div>
    </div>
  );
}
