// Reading progress, kept only in the reader's browser (localStorage). No accounts, no server.
// The store is a set of lesson permalinks such as "/concepts/evaluation-fundamentals/eval".
import {useCallback, useSyncExternalStore} from 'react';

const KEY = 'evals-handbook:done';
const EVENT = 'evals-handbook:progress';
const EMPTY = [];

let cachedRaw = null;
let cachedList = EMPTY;

function read() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY; // storage blocked (private mode, strict settings)
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = JSON.parse(raw ?? '[]');
      cachedList = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : EMPTY;
    } catch {
      cachedList = EMPTY;
    }
  }
  return cachedList;
}

function write(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback) {
  const onStorage = (e) => {
    if (e.key === KEY) callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', onStorage); // other tabs
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
}

/** All completed lesson paths. Empty during server rendering. */
export function useDoneList() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** [isDone, toggle] for one lesson path. */
export function useDone(path) {
  const list = useDoneList();
  const isDone = list.includes(path);
  const toggle = useCallback(() => {
    const current = read();
    write(current.includes(path) ? current.filter((p) => p !== path) : [...current, path]);
  }, [path]);
  return [isDone, toggle];
}
