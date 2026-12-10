import { useEffect, useRef, useState } from 'react';
import { rotationDayMs, selectHomeContent, type RotationHistory } from '../utils/homeRotation';

type History = Record<string, RotationHistory>;
const storageKey = 'gallipoli-home-rotation-v1';
let memory: History = {};

function isHistory(value: unknown): value is RotationHistory {
  if (typeof value !== 'object' || value === null || !('seen' in value) || !('last' in value)) return false;
  return Array.isArray(value.seen) && value.seen.every((id) => typeof id === 'string') &&
    Array.isArray(value.last) && value.last.every((id) => typeof id === 'string');
}

function watchHistory(group: string) {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}');
    if (typeof stored === 'object' && stored !== null) {
      const current = (stored as Record<string, unknown>)[group];
      if (isHistory(current)) return current;
    }
  } catch {
    // The current page can still rotate if storage is unavailable or malformed.
  }
  return memory[group];
}

function saveHistory(group: string, value: RotationHistory) {
  memory = { ...memory, [group]: value };
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}');
    window.localStorage.setItem(storageKey, JSON.stringify({
      ...(stored && typeof stored === 'object' ? stored : {}), [group]: value,
    }));
  } catch {
    // Keep the in-memory selection for this page.
  }
}

export function useHomeRotation<T extends { href: string }>(content: T[], group: string, count: number) {
  const currentDay = Math.floor(Date.now() / rotationDayMs);
  const [items, setItems] = useState(() => selectHomeContent(content, currentDay, count).items);
  const visitDay = useRef<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh(force = false) {
      const now = Date.now();
      const day = Math.floor(now / rotationDayMs);
      if (force || visitDay.current !== day) {
        const next = selectHomeContent(content, day, count, watchHistory(group));
        saveHistory(group, next.history);
        visitDay.current = day;
        setItems(next.items);
      }
      clearTimeout(timer);
      timer = setTimeout(refresh, (day + 1) * rotationDayMs - now);
    }
    function onReturn(event: PageTransitionEvent) { refresh(event.persisted); }
    function onVisibility() { if (document.visibilityState === 'visible') refresh(); }
    refresh();
    window.addEventListener('pageshow', onReturn);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', onReturn);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [content, count, group]);

  return items;
}
