// Shown in place of the left panel after it is hidden: a slim rail with a round
// "show sidebar" button at the top, instead of Docusaurus's full-height arrow bar.
import React from 'react';
import {ChevronsRight} from '@site/src/components/Icons';
import styles from './styles.module.css';

export default function DocRootLayoutSidebarExpandButton({toggleSidebar}) {
  return (
    <div className={styles.rail}>
      <button type="button" className={styles.button} title="Show sidebar" aria-label="Show sidebar" onClick={toggleSidebar}>
        <ChevronsRight />
      </button>
    </div>
  );
}
