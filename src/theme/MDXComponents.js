// Makes the lesson components available in every .mdx file without an import,
// wraps every Markdown table in a scroll box so wide tables never overflow the page,
// and gives links to other lessons a definition tooltip.
import React from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import Definition from '@site/src/components/Definition';
import Quiz from '@site/src/components/Quiz';
import TermLink from '@site/src/components/TermLink';

function Table(props) {
  return (
    <div className="table-scroll">
      <table {...props} />
    </div>
  );
}

// A blank corner cell in a comparison table's header row is rendered as an ordinary
// cell: an empty header cell is announced as nothing by screen readers.
function Th({children, ...props}) {
  const isEmpty = React.Children.toArray(children).every((c) => typeof c === 'string' && c.trim() === '');
  return isEmpty ? <td {...props} /> : <th {...props}>{children}</th>;
}

function A(props) {
  return <TermLink OriginalLink={MDXComponents.a} {...props} />;
}

export default {
  ...MDXComponents,
  a: A,
  table: Table,
  th: Th,
  Definition,
  Quiz,
};
