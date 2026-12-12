import { normalizeSearch } from '../utils/search';
import { beginnerGuide } from './beginnerGuide';
import { blogPaths } from './blogCopy';
import { blogs } from './blogs';
import { aboutPaths } from './community';
import { cyberWatchPaths } from './cyberWatch';
import { getAllEvents } from './events';
import { getPageMeta } from './pages';
import { learningTracks, trackId } from './programs';
import { articlePath, eventPath, hallOfFamePaths } from './routes';
import { sitePaths, type SiteLanguage } from './siteLanguage';
import { turkishGuide } from './turkishGuide';

export type SearchKind = 'page' | 'article' | 'program' | 'event';

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  meta: string;
  path: string;
  lang?: SiteLanguage;
  date: number;
  normalizedTitle: string;
  normalizedText: string;
}

const pageLinks: Record<SiteLanguage, [string, string][]> = {
  tr: [
    ['Başlangıç rehberi', turkishGuide.path], ['Programlar', sitePaths.programs.tr], ['Etkinlikler', sitePaths.events.tr],
    ['Makaleler', blogPaths.tr], ['Siber Olaylar', cyberWatchPaths.tr], ['Topluluk', '/topluluk/'],
    ['Hakkında', aboutPaths.tr], ['Ekip', sitePaths.team.tr], ['Onur Listesi', hallOfFamePaths.tr], ['İletişim', sitePaths.contact.tr],
  ],
  en: [
    ['Start here', beginnerGuide.path], ['Programs', sitePaths.programs.en], ['Events', sitePaths.events.en],
    ['Blog', blogPaths.en], ['Cyber Watch', cyberWatchPaths.en], ['Community', '/community/'],
    ['About', aboutPaths.en], ['Team', sitePaths.team.en], ['Hall of Fame', hallOfFamePaths.en], ['Contact', sitePaths.contact.en],
  ],
};

function entry(fields: Omit<SearchEntry, 'normalizedTitle' | 'normalizedText'>, text: (string | undefined)[]): SearchEntry {
  return {
    ...fields,
    normalizedTitle: normalizeSearch(fields.title),
    normalizedText: normalizeSearch([fields.title, fields.meta, ...text].filter(Boolean).join(' ')),
  };
}

const day = (value: Date) => value.toISOString().slice(0, 10);

function build(language: SiteLanguage): SearchEntry[] {
  const pages = pageLinks[language].map(([title, path]) =>
    entry({ id: `page:${path}`, kind: 'page', title, meta: path, path, date: 0 }, [getPageMeta(path).description]));

  const articles = blogs.map((blog) => {
    const published = blog.publishedAt ? new Date(blog.publishedAt) : undefined;
    return entry({
      id: `article:${blog.slug}`, kind: 'article', title: blog.title, path: articlePath(blog.slug), lang: blog.language ?? 'tr',
      meta: [blog.author, published && day(published)].filter(Boolean).join(' · '), date: published?.getTime() ?? 0,
    }, [blog.excerpt, ...blog.tags]);
  });

  const programs = learningTracks.map((track) => {
    const content = language === 'tr' ? track.tr : track;
    return entry({
      id: `program:${trackId(track)}`, kind: 'program', title: content.title, path: `${sitePaths.programs[language]}#${trackId(track)}`,
      meta: content.topics.slice(0, 3).join(' · '), date: 0,
    }, [content.description, content.outcome, ...content.topics, track.title]);
  });

  const events = getAllEvents().map((event) => entry({
    id: `event:${event.id}`, kind: 'event', title: event.title, path: eventPath(event.id),
    meta: [day(event.date), event.speaker?.name ?? event.instructor].filter(Boolean).join(' · '), date: event.date.getTime(),
  }, [event.description, event.instructor, ...event.tags]));

  return [...pages, ...articles, ...programs, ...events];
}

const indexes = new Map<SiteLanguage, SearchEntry[]>();

export function searchIndex(language: SiteLanguage) {
  let index = indexes.get(language);
  if (!index) indexes.set(language, (index = build(language)));
  return index;
}

/** What the palette lists before anything is typed: every section, then the newest articles. */
export function suggestedEntries(index: SearchEntry[], articles = 5) {
  const latest = index.filter(({ kind }) => kind === 'article').sort((a, b) => b.date - a.date).slice(0, articles);
  return [...index.filter(({ kind }) => kind === 'page'), ...latest];
}

const kindOrder: Record<SearchKind, number> = { page: 0, program: 1, article: 2, event: 3 };

/** Every word must match. Words that start a title word rank first, then title matches, then matches in the text. */
export function searchEntries(index: SearchEntry[], query: string, limit = 20) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const ranked: { entry: SearchEntry; score: number }[] = [];
  for (const candidate of index) {
    let score = 0;
    for (const term of terms) {
      const at = candidate.normalizedTitle.indexOf(term);
      const startsWord = at === 0 || (at > 0 && !/[\p{L}\p{N}]/u.test(candidate.normalizedTitle[at - 1]));
      const points = startsWord ? 4 : at > 0 ? 2 : candidate.normalizedText.includes(term) ? 1 : 0;
      if (!points) { score = 0; break; }
      score += points;
    }
    if (score) ranked.push({ entry: candidate, score });
  }
  return ranked
    .sort((a, b) => b.score - a.score || kindOrder[a.entry.kind] - kindOrder[b.entry.kind] || b.entry.date - a.entry.date)
    .slice(0, limit)
    .map(({ entry: match }) => match);
}
