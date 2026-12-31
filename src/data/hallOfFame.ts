import { normalizeSearch } from '../utils/search';
import { blogPaths } from './blogCopy';
import { blogs } from './blogs';
import { getAllEvents } from './events';
import { gallipoliProfiles } from './gallipoliIds';
import contributorSnapshot from './github-contributors.json';
import { eventPath } from './routes';

export { hallOfFamePaths } from './routes';
import type { SiteLanguage } from './siteLanguage';
import { mentors } from './team';


export type ContributionKind = 'core' | 'article' | 'talk' | 'code' | 'mentor' | 'volunteer' | 'security';

type Localized = Record<SiteLanguage, string>;

export interface SecurityReport {
  name: string;
  /** YYYY-MM-DD, when the report arrived. */
  date: string;
  /** One public sentence about what was fixed; never how to exploit it. */
  summary: Localized;
  github?: string;
}

export interface Volunteer {
  name: string;
  /** YYYY-MM-DD, when the work started. */
  since: string;
  work: Localized;
  github?: string;
}

/** Researchers who reported a vulnerability in Gallipoli's own sites or tools. Add them in the pull request that ships the fix. */
export const securityReports: SecurityReport[] = [
  {
    name: 'Efe Kırbaş',
    github: 'efekirbas',
    date: '2026-12-31',
    summary: { tr: 'Sorumlu güvenlik bildirimi için teşekkür ederiz.', en: 'Thank you for the responsible security report.' },
  },
];

/** Work that leaves no article, talk or commit behind: moderation, design, event production, translation. Added by pull request. */
export const volunteers: Volunteer[] = [];

/**
 * One person under two names: the spelling on the left is merged into the name on the right, which
 * may itself be an alias or a Gallipoli ID username. Only link names that are known to be one person,
 * such as a byline and a GitHub account named after it; never by guesswork.
 */
const aliases: Record<string, string> = {
  ozancolhak: 'Ozan İsmail Çolhak',
  MatjazM2020: 'Matjaz Madon',
  burakkirac58: 'Burak Kıraç',
  efekirbas: 'Efe Kırbaş',
  Meryemsahin0: 'Meryem Şahin',
  KadirKayacan: 'Abdulkadir Kayacan',
  kapit4nm: 'Onur Kütük',
  ibrahimergl: 'Halil İbrahim Eroğlu',
  erenkocak1: 'Yusuf Eren Koçak',
  yusufsercan: 'Yusuf Sercan İşci',
  beratocal7: 'Berat Öcal',
  bcaglarr: 'Bağdagül Çağlar',
  // Core team: the names each member publishes under, confirmed by the community leader. Their
  // Gallipoli ID already links the same name through LinkedIn. The card keeps the nickname.
  'Güven Emre Keskin': 'ss',
  'Simge Yiğit': 'simi',
  'Meryem Şahin': 'meryem',
  'Bağdagül Çağlar': 'bade',
  'Sebahat Kuşcu': 'sebu',
  'Hiranur Gemalmaz': 'hinula',
  'aymaan-balbale': 'griffin',
  'Abdulkadir Kayacan': 'lambert',
  'Burak Kıraç': 'burak',
  'Onur Kütük': 'onur',
};

/**
 * People left off the list: the name as their card shows it, their GitHub login or their Gallipoli ID
 * username. Case and Turkish letters do not matter. Their articles and talks stay on the site.
 */
const optOut: string[] = [
  'Ayşe Bayraktar',
  'Nur Sena Avcı',
  'Nadir Şensoy',
  'Hilal Kavas',
  'Toygun Kavas',
  'Rakun Toygun',
  'Hüseyin Aydın',
];

/** The founder and the community leader host the list rather than appear on it (Gallipoli ID usernames). */
const hosts = ['mgogebakan', 'k4yra'];

export interface HallOfFamePerson {
  id: string;
  name: string;
  /** YYYY-MM-DD of the first recorded contribution. */
  first?: string;
  core?: { username: string; gid: string; role: string };
  /** The byline the person publishes under most often, for the author filter on the article list. */
  articles?: { author: string };
  talks: { title: string; path: string; date: string }[];
  code?: { login: string };
  mentor?: boolean;
  volunteer?: Localized;
  security: SecurityReport[];
  linkedin?: string;
}

// Mentors lead the list, then speakers, then everyone else; each group runs by first contribution.
const listGroup = (entry: HallOfFamePerson) => (entry.mentor ? 0 : entry.talks.length ? 1 : 2);
const key = (value: string) => normalizeSearch(value).replace(/\s+/g, ' ');
const cleanName = (value: string) => value.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}️‍]/gu, '').replace(/\s+/g, ' ').trim();
const day = (value: Date | string) => (typeof value === 'string' ? value : value.toISOString()).slice(0, 10);

function build(): HallOfFamePerson[] {
  const people = new Map<string, HallOfFamePerson>();
  const nameRanks = new Map<string, number>();
  const bylines = new Map<string, Map<string, number>>();
  const identities = new Map<string, string>(Object.entries(aliases).map(([from, to]) => [key(from), key(to)]));
  // Follows aliases to the end, so a GitHub login can lead to a byline and on to a core team member.
  const resolve = (name: string) => {
    let id = key(name);
    for (const seen = new Set<string>(); identities.has(id) && !seen.has(id); id = identities.get(id)!) seen.add(id);
    return id;
  };

  // Lower ranks name the card: a byline beats a speaker listing, which beats a GitHub profile name.
  const person = (id: string, name: string, rank: number) => {
    let entry = people.get(id);
    if (!entry) {
      entry = { id: id.replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, ''), name, talks: [], security: [] };
      people.set(id, entry);
      nameRanks.set(id, rank);
    } else if (rank < (nameRanks.get(id) ?? Infinity)) {
      entry.name = name;
      nameRanks.set(id, rank);
    }
    return entry;
  };
  const started = (entry: HallOfFamePerson, date: string) => {
    if (!entry.first || date < entry.first) entry.first = date;
  };

  for (const profile of gallipoliProfiles) {
    const id = `core ${profile.username}`;
    const entry = person(id, profile.displayName, 0);
    entry.core = { username: profile.username, gid: profile.gid, role: profile.role };
    if (profile.authorName) identities.set(key(profile.authorName), id);
    if (profile.github) identities.set(key(profile.github), id);
    // A GitHub login identical to the profile's username is the same public handle, not a new link.
    identities.set(key(profile.username), id);
  }

  for (const blog of blogs) {
    const id = resolve(blog.author);
    const entry = person(id, blog.author, 1);
    const names = bylines.get(id) ?? new Map<string, number>();
    names.set(blog.author, (names.get(blog.author) ?? 0) + 1);
    bylines.set(id, names);
    if (blog.publishedAt) started(entry, day(blog.publishedAt));
  }

  for (const event of getAllEvents().filter(({ isPast }) => isPast)) {
    const name = event.speaker?.name ?? event.instructor;
    const entry = person(resolve(name), name, 2);
    entry.talks.push({ title: event.title, path: eventPath(event.id), date: day(event.date) });
    entry.linkedin ??= event.speaker?.linkedin;
    started(entry, day(event.date));
  }

  for (const mentor of mentors) person(resolve(mentor.name), mentor.name, 3).mentor = true;

  for (const volunteer of volunteers) {
    const entry = person(resolve(volunteer.github ?? volunteer.name), volunteer.name, 4);
    entry.volunteer = volunteer.work;
    started(entry, volunteer.since);
  }

  for (const report of securityReports) {
    const entry = person(resolve(report.github ?? report.name), report.name, 5);
    entry.security.push(report);
    started(entry, report.date);
  }

  for (const contributor of contributorSnapshot.contributors) {
    const byLogin = resolve(contributor.login);
    const byName = contributor.name ? resolve(contributor.name) : undefined;
    const id = people.has(byLogin) || !byName || !people.has(byName) ? byLogin : byName;
    const entry = person(id, cleanName(contributor.name ?? '') || contributor.login, 6);
    entry.code = { login: contributor.login };
    started(entry, contributor.firstContribution);
  }

  const hidden = new Set([...optOut, ...hosts].map(resolve));
  return [...people.entries()]
    .filter(([id, entry]) => ![id, key(entry.name), entry.code && key(entry.code.login)].some((name) => name && hidden.has(name)))
    .map(([id, entry]) => {
      const names = [...(bylines.get(id) ?? new Map<string, number>()).entries()];
      const byline = names.sort((a, b) => b[1] - a[1])[0]?.[0];
      const articles = byline ? { author: byline } : undefined;
      // Outside the core team, a card carries the byline the person publishes under most often.
      return { ...entry, name: entry.core ? entry.name : byline ?? entry.name, articles, talks: entry.talks.sort((a, b) => a.date.localeCompare(b.date)) };
    })
    .sort((a, b) => listGroup(a) - listGroup(b)
      || (a.first && b.first ? a.first.localeCompare(b.first) : a.first ? -1 : b.first ? 1 : 0)
      || a.name.localeCompare(b.name, 'tr'));
}

export const hallOfFame = build();

export function hallOfFameKinds(entry: HallOfFamePerson): ContributionKind[] {
  return ([
    ['core', !!entry.core], ['article', !!entry.articles], ['talk', entry.talks.length > 0], ['code', !!entry.code],
    ['mentor', !!entry.mentor], ['volunteer', !!entry.volunteer], ['security', entry.security.length > 0],
  ] as const).filter(([, present]) => present).map(([kind]) => kind);
}

export const authorArticlesPath = (author: string, language: SiteLanguage) => `${blogPaths[language]}?author=${encodeURIComponent(author)}`;

export const hallOfFameStats = {
  people: hallOfFame.length,
  articles: blogs.length,
  talks: getAllEvents().filter(({ isPast }) => isPast).length,
  commits: contributorSnapshot.contributors.reduce((sum, { commits }) => sum + commits, 0),
};
