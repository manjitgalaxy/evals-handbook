// Adds a "Mark as done" button above the normal footer of every written lesson.
import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import MarkAsDone from '@site/src/components/Progress/MarkAsDone';
import terms from '@site/src/data/terms.json';

export default function FooterWrapper(props) {
  const {metadata} = useDoc();
  return (
    <>
      {terms[metadata.permalink] && <MarkAsDone path={metadata.permalink} />}
      <Footer {...props} />
    </>
  );
}
