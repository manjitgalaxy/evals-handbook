// Replaces Docusaurus's default "«" bar at the bottom of the left panel
// with a labelled "Hide sidebar" button.
import React from 'react';
import {ChevronsLeft} from '@site/src/components/Icons';
import styles from './styles.module.css';

export default function CollapseButton({onClick}) {
  return (
    <div className={styles.wrapper}>
      <button type="button" className={styles.button} title="Hide sidebar" onClick={onClick}>
        <ChevronsLeft />
        <span>Hide sidebar</span>
      </button>
    </div>
  );
}
