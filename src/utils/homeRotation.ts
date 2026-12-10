export const rotationDayMs = 86_400_000;

export interface RotationHistory {
  seen: string[];
  last: string[];
}

interface Rotatable {
  href: string;
}

function hash(value: string) {
  let total = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    total = Math.imul(total ^ value.charCodeAt(index), 16777619);
  }
  return (total ^ (total >>> 16)) >>> 0;
}

export function eligibleHomeContent<T extends Rotatable>(content: T[], day: number) {
  // A published item's day group stays stable even when new items enter the catalog.
  return content.filter(({ href }) => hash(href) % 2 === day % 2);
}

export function selectHomeContent<T extends Rotatable>(
  content: T[], day: number, count: number, history?: RotationHistory,
) {
  const eligible = eligibleHomeContent(content, day).sort(
    (first, second) => hash(`${day}:${first.href}`) - hash(`${day}:${second.href}`),
  );
  const seen = new Set(history?.seen);
  const last = new Set(history?.last);
  const fresh = eligible.filter(({ href }) => !seen.has(href));
  const items = fresh.slice(0, count);

  if (items.length < count) {
    const chosen = new Set(items.map(({ href }) => href));
    const remaining = eligible.filter(({ href }) => !chosen.has(href));
    const ordered = [...remaining.filter(({ href }) => !last.has(href)), ...remaining.filter(({ href }) => last.has(href))];
    for (const { href } of eligible) seen.delete(href);
    items.push(...ordered.slice(0, count - items.length));
  }

  for (const { href } of items) seen.add(href);
  return {
    items,
    history: { seen: content.filter(({ href }) => seen.has(href)).map(({ href }) => href), last: items.map(({ href }) => href) },
  };
}
