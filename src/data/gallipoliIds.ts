import { AllowedSkill, GallipoliProfile } from '../types/gallipoliId';

const rawProfiles: GallipoliProfile[] = [
  {
    gid: 'GID-000001',
    username: 'mgogebakan',
    displayName: 'MG',
    role: 'Founder',
    domains: ['Application Security', 'Security Research'],
    image: '/img/mg.jpg',
    bio: '',
    evidences: [
      {
        id: 'ev-mg-1',
        title: 'Gallipoli WebSec Mentorship Contribution',
        type: 'mentorship',
        status: 'verified',
        date: '2026',
        skills: ['Web Application Security'],
        proofLabel: 'Gallipoli WebSec Program',
        proofUrl: '/programs',
        verifiedBy: 'Core Team Review',
        verificationPrUrl: 'https://github.com/gallipolixyz/gallipolixyz.github.io/pulls',
      },
    ],
    links: {
      linkedin: 'https://www.linkedin.com/in/mgogebakan/',
    },
  },
  {
    gid: 'GID-000002',
    username: 'k4yra',
    displayName: 'k4yra',
    role: 'Community Leader',
    domains: [],
    image: '/img/pp2.jpeg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/kayra-öksüz-ab061a1ba',
    },
  },
  {
    gid: 'GID-000003',
    username: 'ss',
    displayName: 'ss',
    role: 'Beta Team Lead',
    domains: [],
    image: '/img/emre.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/güven-emre-keskin-553160294/',
    },
  },
  {
    gid: 'GID-000004',
    username: 'simi',
    displayName: 'simi',
    role: 'Alpha Team Lead',
    domains: [],
    image: '/img/simi.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/simge-yigit-simiv/',
    },
  },
  {
    gid: 'GID-000005',
    username: 'meryem',
    displayName: 'Meryem',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/meryem.png',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/meryem-%C5%9Fahin-027a5a2a6/',
    },
  },
  {
    gid: 'GID-000006',
    username: 'bade',
    displayName: 'bade',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/Bade.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/bagdagul-caglar-',
    },
  },
  {
    gid: 'GID-000007',
    username: 'sebu',
    displayName: 'sebü',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/Sebu.jpeg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/sebahat-k-929b45375',
    },
  },
  {
    gid: 'GID-000008',
    username: 'hinula',
    displayName: 'hinula',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/hinula.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/hiranurgemalmaz',
    },
  },
  {
    gid: 'GID-000009',
    username: 'griffin',
    displayName: 'Griffin',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/ayman-balbale.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/aymaan-balbale-4468b2336',
    },
  },
  {
    gid: 'GID-000010',
    username: 'lambert',
    displayName: 'lambert',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/kadir-kayacan.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/kadirkayacan',
    },
  },
  {
    gid: 'GID-000011',
    username: 'burak',
    displayName: 'burak',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/burak.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/burak-kira%C3%A7-51b80a386',
    },
  },
  {
    gid: 'GID-000012',
    username: 'onur',
    displayName: 'onur',
    role: 'Champions Team Member',
    domains: [],
    image: '/img/onur.jpg',
    bio: '',
    evidences: [],
    links: {
      linkedin: 'https://www.linkedin.com/in/onurkutuk',
    },
  },
];

const CVE_ALLOWED_DOMAINS = [
  'cve.org',
  'nvd.nist.gov',
  'github.com/advisories',
  'cveawg.mitre.org',
];

function validateProfiles(profiles: GallipoliProfile[]): GallipoliProfile[] {
  const seenGids = new Set<string>();
  const seenUsernames = new Set<string>();

  for (const profile of profiles) {
    if (seenGids.has(profile.gid)) {
      throw new Error(`[Gallipoli ID Error] Duplicate GID: ${profile.gid}`);
    }
    if (seenUsernames.has(profile.username.toLowerCase())) {
      throw new Error(`[Gallipoli ID Error] Duplicate username: ${profile.username}`);
    }
    seenGids.add(profile.gid);
    seenUsernames.add(profile.username.toLowerCase());

    for (const ev of profile.evidences) {
      // 1. Kanıt linki geçerli bir URL olmalıdır
      const isValidUrl =
        ev.proofUrl.startsWith('/') ||
        ev.proofUrl.startsWith('https://') ||
        ev.proofUrl.startsWith('http://');

      if (!isValidUrl) {
        throw new Error(
          `[Gallipoli ID Error] "${profile.username}" -> "${ev.title}" kaydında geçerli bir proofUrl (/, http:// veya https://) zorunludur.`
        );
      }

      // 2. CVE iddiası varsa resmi otorite linki zorunludur
      if (ev.type === 'cve') {
        const isValidCveSource = CVE_ALLOWED_DOMAINS.some((domain) =>
          ev.proofUrl.toLowerCase().includes(domain)
        );
        if (!isValidCveSource) {
          throw new Error(
            `[Gallipoli ID Error] "${profile.username}" CVE iddiası (${ev.title}) için resmi bir CVE kaynağı (cve.org, nvd.nist.gov, github.com/advisories) zorunludur.`
          );
        }
      }

      // 3. Verified işaretlenen kanıtta onaylayan kişi/rol zorunludur
      if (ev.status === 'verified' && (!ev.verifiedBy || ev.verifiedBy.trim() === '')) {
        throw new Error(
          `[Gallipoli ID Error] "${profile.username}" -> "${ev.title}" verified olarak işaretlenmiş ama verifiedBy belirtilmemiş.`
        );
      }
    }
  }

  return profiles.sort((a, b) => a.gid.localeCompare(b.gid));
}

export const gallipoliProfiles: GallipoliProfile[] = validateProfiles(rawProfiles);

export const getProfileByUsername = (username: string): GallipoliProfile | undefined => {
  return gallipoliProfiles.find(
    (profile) => profile.username.toLowerCase() === username.toLowerCase()
  );
};

// Sadece status === 'verified' olan kanıtlardan yetkinlik listesini otomatik çıkarır
export const getVerifiedSkills = (profile: GallipoliProfile): AllowedSkill[] => {
  const skillSet = new Set<AllowedSkill>();
  for (const ev of profile.evidences) {
    if (ev.status === 'verified') {
      for (const skill of ev.skills) {
        skillSet.add(skill);
      }
    }
  }
  return Array.from(skillSet);
};