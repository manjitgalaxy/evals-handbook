// A Markdown link that, when it points to another lesson, shows that lesson's
// one-line definition on hover or keyboard focus. Definitions come from
// src/data/terms.json (generated from each lesson's `definition` front matter).
import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import terms from '@site/src/data/terms.json';
import styles from './styles.module.css';

const WIDTH = 320; // px, keep in sync with .tooltip max width
const GAP = 8;

function lessonPath(href) {
  if (typeof href !== 'string' || !href.startsWith('/')) return null;
  const path = href.split('#')[0].replace(/\/$/, '');
  return terms[path] ? path : null;
}

export default function TermLink({OriginalLink, ...props}) {
  const {pathname} = useLocation();
  const path = lessonPath(props.href);
  const id = useId();
  const anchorRef = useRef(null);
  const [pos, setPos] = useState(null);

  const show = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const width = Math.min(WIDTH, vw - 2 * GAP);
    const left = Math.max(GAP, Math.min(r.left, vw - width - GAP));
    const below = r.bottom + GAP + 120 < window.innerHeight;
    setPos(below ? {left, width, top: r.bottom + GAP} : {left, width, bottom: window.innerHeight - r.top + GAP});
  }, []);
  const hide = useCallback(() => setPos(null), []);

  useEffect(() => {
    if (!pos) return undefined;
    const onKey = (e) => e.key === 'Escape' && hide();
    window.addEventListener('scroll', hide, {passive: true});
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', hide);
      window.removeEventListener('keydown', onKey);
    };
  }, [pos, hide]);

  if (!path || path === pathname.replace(/\/$/, '')) return <OriginalLink {...props} />;

  const term = terms[path];
  return (
    <span
      ref={anchorRef}
      className={styles.anchor}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}>
      <OriginalLink {...props} aria-describedby={pos ? id : undefined} />
      {pos && (
        <span role="tooltip" id={id} className={styles.tooltip} style={pos}>
          <strong className={styles.title}>{term.title}</strong>
          {term.definition}
        </span>
      )}
    </span>
  );
}
