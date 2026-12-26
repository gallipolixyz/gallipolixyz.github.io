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
  | 'Defensive Security'
  | 'Digital Forensics'
  | 'Network Security'
  | 'AI Security'
  | 'Mobile Application Security'
  | 'Cloud Security'
  | 'Linux & System Security'
  | 'OSINT'
  | 'CTF & Exploitation'
  | 'Technical Writing'
  | 'Agentic Security'
  | 'Write-up'
  | 'Pentest'
  | 'Mentorship'
  | 'Community Leadership'
  | 'Event Operations'
  | 'Team Operations'
  | 'Community Contribution';

export interface EvidenceItem {
  id: string;
  title: string;
  type: EvidenceType;
  /** Only verified evidence adds skills to a profile. */
  status: EvidenceStatus;
  /** YYYY, YYYY-MM or YYYY-MM-DD. */
  date: string;
  skills: AllowedSkill[];
  /** A Gallipoli article or event path, or a public https:// link. */
  proofUrl: string;
  /** Required for verified evidence that is not matched to a Gallipoli article or event. */
  verifiedBy?: string;
  /** The pull request in this repository where the evidence was approved. */
  verificationPrUrl?: string;
}

export interface GallipoliProfile {
  /** GID-1: the next free number, without leading zeros */
  gid: string;
  /** Lowercase handle used in /id/<username>/. */
  username: string;
  displayName: string;
  /** Byline used on Gallipoli articles and events, checked against publication and session evidence. Never shown. */
  authorName?: string;
  /** GitHub username without @. Adds the GitHub and Gallipoli contributions links. */
  github?: string;
  role: string;
  domains: string[];
  image: string;
  bio?: string;
  evidences: EvidenceItem[];
  links: {
    linkedin?: string;
  };
}
