import React from 'react';
import clsx from 'clsx';
import {useDone} from './store';
import styles from './styles.module.css';

/** "Mark as done" button shown at the end of every lesson. */
export default function MarkAsDone({path}) {
  const [isDone, toggle] = useDone(path);
  return (
    <div className={clsx('lesson-progress', styles.bar)}>
      <button
        type="button"
        className={clsx('button', isDone ? 'button--primary' : 'button--outline button--primary', styles.button)}
        aria-pressed={isDone}
        onClick={toggle}>
        <span aria-hidden="true" className={styles.icon}>
          {isDone ? '✓' : '○'}
        </span>
        {isDone ? 'Done' : 'Mark as done'}
      </button>
      <span className={styles.hint}>
        {isDone ? 'Ticked in the sidebar. Click again to undo.' : 'Saved in this browser only.'}
      </span>
    </div>
  );
}
