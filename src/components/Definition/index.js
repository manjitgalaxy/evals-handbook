import React from 'react';
import styles from './styles.module.css';

/**
 * The one-line definition at the top of every lesson.
 *
 *   <Definition term="Eval">
 *     An eval is a repeatable test that measures how well an AI system does a task.
 *   </Definition>
 *
 * `term` is used for screen readers; the lesson title already shows it visually.
 */
export default function Definition({term, children}) {
  return (
    <aside className={styles.definition} aria-label={term ? `Definition of ${term}` : 'Definition'}>
      <div className={styles.label} aria-hidden="true">
        Definition
      </div>
      <div className={styles.body}>{children}</div>
    </aside>
  );
}
