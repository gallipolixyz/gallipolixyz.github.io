export type EvidenceType =
  | 'cve'
  | 'mentorship'
  | 'open-source'
  | 'challenge'
  | 'ctf'
  | 'session'
  | 'publication'
  | 'community';

export type EvidenceStatus = 'verified' | 'pending';

export type AllowedSkill =
  | 'Web Application Security'
  | 'API Security'
  | 'Code Review'
  | 'Vulnerability Research'
  | 'Offensive Security'
  | 'Digital Forensics'
  | 'Network Security'
  | 'AI Security'
  | 'Cloud Security'
  | 'Linux & System Security'
  | 'OSINT'
  | 'CTF & Exploitation'
  | 'Technical Writing'
  | 'Mentorship'
  | 'Community Leadership'
  | 'Event Operations'
  | 'Team Operations'
  | 'Community Contribution';

export interface EvidenceItem {
  id: string;
  title: string;
  type: EvidenceType;
  status: EvidenceStatus;        // 'verified' olmadan skill vitrine çıkmaz
  date: string;
  skills: AllowedSkill[];
  proofUrl: string;              // Artık zorunlu: kanıtsız iddia girilemez
  proofLabel: string;
  verifiedBy?: string;           // status: 'verified' ise zorunlu (sistem denetler)
  verificationPrUrl?: string;    // Mentorun onayladığı GitHub PR linki
}

export interface GallipoliProfile {
  gid: string;
  username: string;
  displayName: string;
  role: string;
  domains: string[];
  image: string;
  bio?: string;
  evidences: EvidenceItem[];     // Tek gerçek kaynak: sadece kanıtlar girilir
  links: {
    github?: string;
    linkedin?: string;
    contributions?: string;
  };
}