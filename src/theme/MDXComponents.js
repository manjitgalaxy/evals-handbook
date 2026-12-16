// Makes the lesson components available in every .mdx file without an import,
// and wraps every Markdown table in a scroll box so wide tables never overflow the page.
import React from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import Definition from '@site/src/components/Definition';
import Quiz from '@site/src/components/Quiz';

function Table(props) {
  return (
    <div className="table-scroll">
      <table {...props} />
    </div>
  );
}

export default {
  ...MDXComponents,
  table: Table,
  Definition,
  Quiz,
};
