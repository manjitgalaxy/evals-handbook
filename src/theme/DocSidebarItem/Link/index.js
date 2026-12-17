// Adds the "lesson-done" class to sidebar links of lessons the reader marked as done.
import React from 'react';
import clsx from 'clsx';
import Link from '@theme-original/DocSidebarItem/Link';
import {useDoneList} from '@site/src/components/Progress/store';

export default function LinkWrapper({item, ...props}) {
  const done = useDoneList();
  const isDone = done.includes(item.href);
  return <Link item={isDone ? {...item, className: clsx(item.className, 'lesson-done')} : item} {...props} />;
}
