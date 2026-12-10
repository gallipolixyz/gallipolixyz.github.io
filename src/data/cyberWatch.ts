export const cyberWatchPaths = { en: '/cyber-watch/', tr: '/tr/cyber-watch/' } as const;
export const cyberWatchDataPath = '/cyber-watch-data.json';
export const cyberWatchArchivePath = '/cyber-watch-archive.json';

export type CyberWatchKind = 'advisory' | 'service' | 'news' | 'research';

export interface CyberWatchEvent {
  id: string;
  title: string;
  url: string;
  publisher: string;
  kind: CyberWatchKind;
  firstAt: string;
  updatedAt: string;
  ids: string[];
  products: string[];
  details: string[];
  confirmed: boolean;
  fixed: boolean;
  withdrawn: boolean;
  active: boolean;
  updates: { at: string; label: string; url: string; publisher: string }[];
}

export interface CyberWatchData {
  version: number;
  publishedAt: string;
  windowDays: number;
  events: CyberWatchEvent[];
  sources: { id: string; label: string; ok: boolean; lastSuccessAt: string | null }[];
}
