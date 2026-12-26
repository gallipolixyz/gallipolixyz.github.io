import type { AllowedSkill, EvidenceItem, EvidenceType, GallipoliProfile } from '../types/gallipoliId';
import type { Accent } from '../utils/accent';
import type { SiteLanguage } from './siteLanguage';
import { blogs } from './blogs';
import { getEventById } from './events';
import { articlePath } from './routes';

export const gallipoliIdSpec = 'v0.1';

// Evidence backed by an article on the Gallipoli blog: the title and date come from the article itself.
function articleEvidence(slug: string, skills: AllowedSkill[]): EvidenceItem {
  const article = blogs.find((entry) => entry.slug === slug);
  if (!article?.publishedAt) throw new Error(`[Gallipoli ID] Unknown or undated article: ${slug}`);
  return {
    id: `article-${slug}`,
    title: article.title,
    type: 'publication',
    status: 'verified',
    date: article.publishedAt.slice(0, 10),
    skills,
    proofUrl: articlePath(slug),
  };
}

// To add yourself, copy the k4yra profile (GID-2): it is the reference for every field.
const rawProfiles: GallipoliProfile[] = [
  {
    gid: 'GID-1',
    username: 'mgogebakan',
    displayName: 'MG',
    role: 'Founder',
    domains: [],
    image: '/img/mg.jpg',
    evidences: [],
    links: { linkedin: 'https://www.linkedin.com/in/mgogebakan/' },
  },
  {
    gid: 'GID-2',
    username: 'k4yra',
    displayName: 'k4yra',
    authorName: 'Kayra Oksuz',
    github: 'oksuzkayra',
    role: 'Community Leader',
    domains: ['Application Security', 'Bug Bounty'],
    image: '/img/pp2.jpeg',
    evidences: [
      articleEvidence('remember-me-forget-mfa', ['Web Application Security', 'Vulnerability Research', 'Technical Writing']),
      articleEvidence('how-i-took-down-an-entire-application', ['Web Application Security', 'Vulnerability Research', 'Technical Writing']),
      articleEvidence('a-graphql-dos-story', ['API Security', 'Vulnerability Research', 'Technical Writing']),
      articleEvidence('five-bounties-one-bug', ['Web Application Security', 'Vulnerability Research', 'Technical Writing']),
    ],
    links: { linkedin: 'https://www.linkedin.com/in/kayra-öksüz-ab061a1ba' },
  },
  {
    gid: 'GID-3',
    username: 'ss',
    displayName: 'ss',
    authorName: 'Güven Emre Keskin',
    github: 'guvenemrekeskin',
    role: 'Beta Team Lead',
    domains: ['Blue Team', 'SOC'],
    image: '/img/emre.jpg',
    evidences: [
      articleEvidence('soc-lab-1-pfsense', ['Defensive Security','Technical Writing']),
      articleEvidence('soc-lab-2-windows11', ['Defensive Security','Technical Writing']),
      articleEvidence('soc-lab-3-winserver', ['Defensive Security','Technical Writing']),
      articleEvidence('soc-lab-4-ad', ['Defensive Security','Technical Writing']),
      articleEvidence('soc-lab-5-ubuntu-wazuh', ['Defensive Security','Technical Writing']),
      articleEvidence('soc-lab-6-wazuh', ['Defensive Security','Technical Writing']),
      articleEvidence('git-cheat-sheet', ['Community Contribution','Technical Writing']),
      articleEvidence('modsecurity', ['Defensive Security','Technical Writing']),
      articleEvidence('network-devices', ['Defensive Security','Technical Writing','Network Security']),
      articleEvidence('lazarus', ['Defensive Security','Technical Writing']),
      articleEvidence('bilge', ['Technical Writing']),
    ],
    links: { linkedin: 'https://www.linkedin.com/in/güven-emre-keskin-553160294/' },
  },
  {
    gid: 'GID-5',
    username: 'simi',
    displayName: 'simi',
    authorName: 'Simge Yiğit',
    github: 'simge-yigit',
    role: 'Alpha Team Lead',
    domains: ['Application Security','Mobile Security','Research'],
    image: '/img/simi.jpg',
    evidences: [
      articleEvidence('native', ['Mobile Application Security','Technical Writing']),
      articleEvidence('code-challenge1-writeup', ['API Security']),
      articleEvidence('frida-labs', ['Mobile Application Security']),
      articleEvidence('androidde-llm', ['AI Security', 'Mobile Application Security', 'Technical Writing']),
      articleEvidence('analiz-sql', ['Mobile Application Security', 'Code Review', 'Technical Writing']),
      articleEvidence('evernote', ['Mobile Application Security', 'Vulnerability Research', 'Technical Writing']),
      articleEvidence('bugrapor-linkedin', ['Mobile Application Security', 'Technical Writing']),
      articleEvidence('alice', ['CTF & Exploitation','Write-up']),
      articleEvidence('allsafe', ['Mobile Application Security', 'Write-up']),
      articleEvidence('android-101', ['Mobile Application Security', 'Technical Writing']),
      articleEvidence('android-runtime', ['Mobile Application Security', 'Technical Writing']),
      articleEvidence('mobilsecurity-owasp10', ['Mobile Application Security', 'Technical Writing']),
      {
        id: 'arxiv-2605-00744',
        title: 'Quantum Gradient-Based Approach for Edge and Corner Detection Using Sobel Kernels',
        type: 'publication',
        status: 'pending',
        date: '2026-05-01',
        skills: ['Technical Writing'],
        proofUrl: 'https://arxiv.org/abs/2605.00744',
      },
    ],
    links: { linkedin: 'https://www.linkedin.com/in/simge-yigit-simiv/' },
  },
  {
    gid: 'GID-6',
    username: 'bade',
    displayName: 'bade',
    authorName: 'Bağdagül Çağlar',
    github: 'bcaglarr',
    role: 'Champions Team Member',
    domains: ['Digital Forensics', 'Windows Security', 'Network Traffic Analysis'],
    image: '/img/Bade.jpg',
    evidences: [
      articleEvidence('edr-atlatan-keylogger-bellek-analizi', ['Digital Forensics', 'Technical Writing']),
      articleEvidence('usb-bellek-windows-dijital-izler', ['Digital Forensics', 'Technical Writing']),
      articleEvidence('wireshark-ile-derin-ag-trafigi-analizi', ['Network Security', 'Technical Writing']),
      articleEvidence('windows-loglari-ransomware-taramasi', ['Digital Forensics', 'Technical Writing']),
    ],
    links: { linkedin: 'https://www.linkedin.com/in/bagdagul-caglar-' },
  },
  {
    gid: 'GID-7',
    username: 'sebu',
    displayName: 'sebü',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/Sebu.jpeg',
    evidences: [],
    links: { linkedin: 'https://www.linkedin.com/in/sebahat-k-929b45375' },
  },
  {
    gid: 'GID-9',
    username: 'griffin',
    displayName: 'Griffin',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/ayman-balbale.jpg',
    evidences: [],
    links: { linkedin: 'https://www.linkedin.com/in/aymaan-balbale-4468b2336' },
  },
  {
    gid: 'GID-10',
    username: 'lambert',
    displayName: 'lambert',
    authorName: 'Abdulkadir Kayacan',
    github: 'KadirKayacan',
    role: 'Champions Team Member',
    domains: ['Network Security', 'Web Security'],
    image: '/img/kadir-kayacan.jpg',
    evidences: [
      articleEvidence('kriptoloji', ['Technical Writing']),
      articleEvidence('library-writeup', ['CTF & Exploitation', 'Write-up']),
      articleEvidence('dijital-delil-kurtarma', ['Digital Forensics', 'Technical Writing']),
      articleEvidence('chocolatefactory-writeup', ['CTF & Exploitation', 'Write-up']),
      articleEvidence('wifi-vulns', ['Network Security', 'Technical Writing']),
      articleEvidence('ss7-acigi', ['Network Security', 'Vulnerability Research', 'Technical Writing']),
    ],
    links: { linkedin: 'https://www.linkedin.com/in/kadirkayacan' },
  },
  {
  gid: 'GID-11',
  username: 'burak',
  displayName: 'Burak Kıraç',
  authorName: 'Burak Kıraç',
  github: 'burakkirac58',
  role: 'Champions Team Member',
  domains: ['Web Application Security', 'Network Security', 'Offensive Security'],
  image: '/img/burak.jpg',
  evidences: [],
  links: { linkedin: 'https://www.linkedin.com/in/burak-kirac/' },
},
  {
    gid: 'GID-12',
    username: 'onur',
    displayName: 'onur',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/onur.jpg',
    evidences: [],
    links: { linkedin: 'https://www.linkedin.com/in/onurkutuk' },
  },
  {
    gid: 'GID-13',
    username: 'sercan',
    displayName: 'sercan',
    authorName: 'Yusuf Sercan İşci',
    github: 'yusufsercan',
    role: 'Champions Team Member',
    domains: ['Offensive Security', 'Web Application Security', 'Network Security'],
    image: '/img/sercan.jpg',
    evidences: [
      articleEvidence('google-dorking-arama-motorlariyla-osint', ['OSINT', 'Technical Writing']),
    ],
    links: { linkedin: 'https://www.linkedin.com/in/yusuf-sercan-i%C5%9Fci-498742387/' },
  },
{
    gid: 'GID-14',
    username: 'proveteran',
    displayName: 'ProVeteran',
    authorName: 'Berat Öcal',
    github: 'beratocal7',
    role: 'Champions Team Member',
    domains: ['Purple Team', 'Ai Security'],
    image: '/img/proveteran.jpeg',
    evidences: [
      articleEvidence('agentic-security-owasp-top-10-2026', ['AI Security', 'Agentic Security', 'Technical Writing',]),
      articleEvidence('oopsie', ['Pentest', 'Write-up',]),
    ],
    links: { linkedin: 'https://www.linkedin.com/in/beratocal7' },
  },
  {
    gid: 'GID-15',
    username: 'gokhan',
    displayName: 'Gökhan',
    github: 'gokhantonkal0',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/gton.webp',
    evidences: [],
    links: { linkedin: 'https://www.linkedin.com/in/gokhan-tonkal0/' },
  },
];

// Official CVE records only. GitHub advisories are matched by path below.
const cveHosts = new Set(['cve.org', 'www.cve.org', 'nvd.nist.gov', 'cveawg.mitre.org']);
const verificationPrPattern = /^https:\/\/github\.com\/gallipolixyz\/gallipolixyz\.github\.io\/pull\/\d+$/;
// GitHub's own rule: letters, digits and single inner hyphens, at most 39 characters.
const githubUsernamePattern = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export const githubProfileUrl = (username: string) => `https://github.com/${username}`;

/** Every pull request the member opened in the gallipolixyz organization. */
export const githubContributionsUrl = (username: string) =>
  `https://github.com/search?q=${encodeURIComponent(`org:gallipolixyz author:${username}`)}&type=pullrequests`;

/**
 * Which Gallipoli record backs this evidence, if any. A publication is matched when the
 * linked article's byline is the member's authorName, a session when the member presented the event.
 */
export function evidenceRecord(profile: GallipoliProfile, evidence: EvidenceItem): 'article' | 'event' | undefined {
  if (!profile.authorName) return undefined;
  if (evidence.type === 'publication') {
    const article = blogs.find(({ slug }) => articlePath(slug) === evidence.proofUrl);
    return article?.author === profile.authorName ? 'article' : undefined;
  }
  if (evidence.type === 'session') {
    const id = evidence.proofUrl.match(/^\/events\/([^/]+)\/$/)?.[1];
    const event = id ? getEventById(id) : undefined;
    return event && [event.instructor, event.speaker?.name].includes(profile.authorName) ? 'event' : undefined;
  }
  return undefined;
}

function httpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}

function validateEvidence(profile: GallipoliProfile, evidence: EvidenceItem) {
  const fail = (message: string): never => {
    throw new Error(`[Gallipoli ID] ${profile.username} → "${evidence.title}": ${message}`);
  };

  if (!/^\d{4}(?:-\d{2}){0,2}$/.test(evidence.date)) fail('date must be YYYY, YYYY-MM or YYYY-MM-DD');
  if (evidence.skills.length === 0) fail('list at least one skill');

  if (evidence.proofUrl.startsWith('/')) {
    const article = blogs.some(({ slug }) => articlePath(slug) === evidence.proofUrl);
    const event = /^\/events\/[^/]+\/$/.test(evidence.proofUrl) && getEventById(evidence.proofUrl.split('/')[2]);
    if (!article && !event) fail('a Gallipoli proof must link to an existing article (/blog/<slug>/) or event (/events/<id>/)');
    if ((evidence.type === 'publication' || evidence.type === 'session') && !evidenceRecord(profile, evidence)) {
      fail(`the linked ${evidence.type === 'publication' ? 'article' : 'event'} does not credit ${profile.authorName ?? 'this member (set authorName)'}`);
    }
  } else {
    const url = httpsUrl(evidence.proofUrl) ?? fail('proofUrl must be a Gallipoli path or an https:// link');
    if (evidence.type === 'cve') {
      const advisory = url.hostname === 'github.com' && /^\/advisories\/GHSA-[\w-]+\/?$/.test(url.pathname);
      if (!cveHosts.has(url.hostname) && !advisory) {
        fail('CVE proof must link to cve.org, nvd.nist.gov, cveawg.mitre.org or a GitHub security advisory');
      }
    }
  }

  if (evidence.verificationPrUrl && !verificationPrPattern.test(evidence.verificationPrUrl)) {
    fail('verificationPrUrl must point to a pull request in gallipolixyz/gallipolixyz.github.io');
  }
  if (evidence.status === 'verified' && !evidenceRecord(profile, evidence) && !evidence.verifiedBy?.trim()) {
    fail('verified evidence needs verifiedBy unless it is matched to a Gallipoli article or event');
  }
}

function validateProfiles(profiles: GallipoliProfile[]) {
  const gids = new Set<string>();
  const usernames = new Set<string>();

  for (const profile of profiles) {
    const fail = (message: string): never => {
      throw new Error(`[Gallipoli ID] ${profile.gid} (${profile.username}): ${message}`);
    };
    if (!/^GID-[1-9]\d*$/.test(profile.gid)) fail('gid must look like GID-1');
    if (!/^[a-z0-9][a-z0-9-]*$/.test(profile.username)) fail('username must use lowercase letters, digits and hyphens');
    if (gids.has(profile.gid)) fail('duplicate gid');
    if (usernames.has(profile.username)) fail('duplicate username');
    gids.add(profile.gid);
    usernames.add(profile.username);

    if (profile.github !== undefined && !githubUsernamePattern.test(profile.github)) {
      fail(`github must be a GitHub username without @ or URL: ${profile.github}`);
    }
    for (const link of Object.values(profile.links)) {
      if (link && !httpsUrl(link)) fail(`links must use https://: ${link}`);
    }
    const evidenceIds = new Set<string>();
    for (const evidence of profile.evidences) {
      if (evidenceIds.has(evidence.id)) fail(`duplicate evidence id: ${evidence.id}`);
      evidenceIds.add(evidence.id);
      validateEvidence(profile, evidence);
    }
  }

  return [...profiles].sort((first, second) => first.gid.localeCompare(second.gid, 'en', { numeric: true }));
}

export const gallipoliProfiles: GallipoliProfile[] = validateProfiles(rawProfiles);

// Exact match: GitHub Pages paths are case-sensitive, so /id/K4yra/ has no page of its own.
export function getProfileByUsername(username: string) {
  return gallipoliProfiles.find((profile) => profile.username === username);
}

export function getVerifiedEvidence(profile: GallipoliProfile) {
  return profile.evidences.filter(({ status }) => status === 'verified');
}

/** Skills are never entered by hand: they come from verified evidence only. */
export function getVerifiedSkills(profile: GallipoliProfile): AllowedSkill[] {
  return [...new Set(getVerifiedEvidence(profile).flatMap(({ skills }) => skills))];
}

export function profileDescription(profile: GallipoliProfile) {
  const skills = getVerifiedSkills(profile);
  return skills.length
    ? `${profile.displayName}, ${profile.role} at Gallipoli. Verified skills: ${skills.join(', ')}.`
    : `${profile.displayName}, ${profile.role} at Gallipoli. Skills appear here once a contribution with public proof is verified.`;
}

// Founders amber, team leads violet, everyone else in the brand cyan.
export function roleAccent(role: string): Accent {
  if (role === 'Founder' || role === 'Community Leader') return 'amber';
  if (role.endsWith('Team Lead')) return 'violet';
  return 'cyan';
}

const roleTranslations: Record<string, string> = {
  Founder: 'Kurucu',
  'Community Leader': 'Topluluk Lideri',
  'Beta Team Lead': 'Beta Ekibi Lideri',
  'Alpha Team Lead': 'Alpha Ekibi Lideri',
  'Champions Team Member': 'Champions Ekibi',
};

export function roleLabel(role: string, language: SiteLanguage) {
  return language === 'tr' ? roleTranslations[role] ?? role : role;
}

export const evidenceTypeLabels: Record<EvidenceType, Record<SiteLanguage, string>> = {
  cve: { en: 'CVE', tr: 'CVE' },
  mentorship: { en: 'Mentorship', tr: 'Mentorluk' },
  'open-source': { en: 'Open source', tr: 'Açık kaynak' },
  challenge: { en: 'Challenge', tr: 'Görev' },
  ctf: { en: 'CTF', tr: 'CTF' },
  session: { en: 'Session', tr: 'Oturum' },
  publication: { en: 'Publication', tr: 'Yazı' },
  community: { en: 'Community', tr: 'Topluluk' },
};
