import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitBranch,
  Github,
  Link2,
  Linkedin,
  ShieldCheck,
  GitPullRequest,
  Terminal,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { EvidenceItem, EvidenceType, GallipoliProfile } from '../types/gallipoliId';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';
import {
  evidenceRecord,
  evidenceTypeLabels,
  gallipoliIdSpec,
  getProfileByUsername,
  getVerifiedEvidence,
  getVerifiedSkills,
  githubContributionsUrl,
  githubProfileUrl,
  roleAccent,
  roleLabel,
} from '../data/gallipoliIds';
import { formatArticleDate } from '../data/blogs';
import { profilePath, siteOrigin } from '../data/routes';
import { accentStyle, type Accent } from '../utils/accent';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { PageTransition } from '../components/PageTransition';
import { NotFound } from './NotFound';

const copy = {
  en: {
    back: 'Back to the team',
    share: 'Copy link',
    copied: 'Link copied',
    skills: 'Verified skills',
    skillsNote: 'Taken only from verified evidence',
    noSkills: 'No verified skills yet. A skill shows up once evidence that lists it is verified.',
    evidence: 'Evidence',
    count: (verified: number, total: number) => `${verified} of ${total} verified`,
    noEvidence: 'No evidence has been added yet.',
    verified: 'Verified',
    pending: 'Pending review',
    awaiting: 'Waiting for a mentor to check the proof',
    verifiedBy: 'Verified by',
    approval: 'Approval',
    matched: { article: 'Matched to the byline on the Gallipoli blog', event: 'Matched to the presenter of the Gallipoli event' },
    proof: { article: 'Gallipoli blog', event: 'Gallipoli event' },
    skillsFor: 'Skills shown by this evidence',
    links: 'Links',
    contributions: 'Gallipoli contributions',
    record: 'Record',
    id: 'ID',
    handle: 'Handle',
    proofs: 'Verified evidence',
    spec: 'Spec',
    opensInNewTab: '(opens in a new tab)',
  },
  tr: {
    back: 'Ekibe dön',
    share: 'Bağlantıyı kopyala',
    copied: 'Bağlantı kopyalandı',
    skills: 'Doğrulanmış yetkinlikler',
    skillsNote: 'Yalnızca doğrulanmış kanıtlardan çıkarılır',
    noSkills: 'Henüz doğrulanmış yetkinlik yok. Bir kanıt doğrulandığında içindeki yetkinlikler burada görünür.',
    evidence: 'Kanıtlar',
    count: (verified: number, total: number) => `${total} kanıttan ${verified} tanesi doğrulandı`,
    noEvidence: 'Henüz kanıt eklenmedi.',
    verified: 'Doğrulandı',
    pending: 'İncelemede',
    awaiting: 'Bir mentorun kanıtı kontrol etmesi bekleniyor',
    verifiedBy: 'Doğrulayan',
    approval: 'Onay',
    matched: { article: 'Gelibolu blogundaki yazar bilgisiyle eşleşti', event: 'Gelibolu etkinliğinin konuşmacısıyla eşleşti' },
    proof: { article: 'Gelibolu blogu', event: 'Gelibolu etkinliği' },
    skillsFor: 'Bu kanıtın gösterdiği yetkinlikler',
    links: 'Bağlantılar',
    contributions: 'Gelibolu katkıları',
    record: 'Kayıt',
    id: 'Kimlik',
    handle: 'Kullanıcı adı',
    proofs: 'Doğrulanmış kanıt',
    spec: 'Sürüm',
    opensInNewTab: '(yeni sekmede açılır)',
  },
} as const;

const evidenceStyle: Record<EvidenceType, { icon: LucideIcon; accent: Accent }> = {
  cve: { icon: Bug, accent: 'amber' },
  mentorship: { icon: Award, accent: 'violet' },
  'open-source': { icon: GitBranch, accent: 'emerald' },
  challenge: { icon: Terminal, accent: 'rose' },
  ctf: { icon: Terminal, accent: 'rose' },
  session: { icon: BookOpen, accent: 'sky' },
  publication: { icon: BookOpen, accent: 'sky' },
  community: { icon: Users, accent: 'cyan' },
};

function formatEvidenceDate(date: string, language: SiteLanguage) {
  if (date.length === 10) return formatArticleDate(date, language);
  if (date.length === 7) {
    return new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(`${date}-01T00:00:00Z`));
  }
  return date;
}

function ExternalAnchor({ href, label, className, children }: React.PropsWithChildren<{ href: string; label: string; className: string }>) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> {label}</span>
      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
    </a>
  );
}

function Evidence({ profile, evidence, language }: { profile: GallipoliProfile; evidence: EvidenceItem; language: SiteLanguage }) {
  const t = copy[language];
  const { icon: Icon, accent } = evidenceStyle[evidence.type];
  const verified = evidence.status === 'verified';
  const record = evidenceRecord(profile, evidence);
  const internal = evidence.proofUrl.startsWith('/');
  const proofClass = 'inline-flex items-center gap-1.5 text-brand underline-offset-4 hover:text-ink hover:underline';
  const pullRequest = evidence.verificationPrUrl?.split('/').pop();

  return (
    <li id={`evidence-${evidence.id}`} className={`scroll-mt-28 rounded-lg border bg-canvas p-5 ${verified ? 'border-line' : 'border-amber-400/40'}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span style={accentStyle(accent)} className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-2.5 py-0.5 text-accent">
            <Icon aria-hidden="true" className="h-3.5 w-3.5" />
            {evidenceTypeLabels[evidence.type][language]}
          </span>
          {verified ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-0.5 text-emerald-300">
              <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
              {t.verified}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-amber-300">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              {t.pending}
            </span>
          )}
        </div>
        <time dateTime={evidence.date} className="font-mono text-xs text-muted">{formatEvidenceDate(evidence.date, language)}</time>
      </div>

      <h3 className="mb-3 font-mono text-base font-bold text-ink sm:text-lg">{evidence.title}</h3>

      <ul aria-label={t.skillsFor} className="mb-4 flex flex-wrap gap-2">
        {evidence.skills.map((skill) => (
          <li key={skill} lang="en" className="rounded border border-line px-2 py-0.5 font-mono text-xs text-muted">{skill}</li>
        ))}
      </ul>

      <div className="flex flex-col justify-between gap-2 border-t border-line pt-3 font-mono text-xs sm:flex-row sm:items-center">
        {internal ? (
          <Link to={evidence.proofUrl} className={proofClass}>
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            {t.proof[evidence.proofUrl.startsWith('/blog/') ? 'article' : 'event']}
          </Link>
        ) : (
          <ExternalAnchor href={evidence.proofUrl} label={t.opensInNewTab} className={proofClass}>
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            {new URL(evidence.proofUrl).hostname}
          </ExternalAnchor>
        )}

        {!verified ? (
          <span className="text-amber-300">{t.awaiting}</span>
        ) : record ? (
          <span className="inline-flex items-center gap-1.5 text-muted">
            <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
            {t.matched[record]}
          </span>
        ) : (
          <span className="inline-flex flex-wrap items-center gap-2 text-muted">
            <span>{t.verifiedBy}: <span className="text-ink">{evidence.verifiedBy}</span></span>
            {evidence.verificationPrUrl && (
              <ExternalAnchor href={evidence.verificationPrUrl} label={t.opensInNewTab} className="inline-flex items-center gap-1 text-emerald-300 hover:underline">
                {t.approval} #{pullRequest}
              </ExternalAnchor>
            )}
          </span>
        )}
      </div>
    </li>
  );
}

export function GallipoliIdContent({ profile, language }: { profile: GallipoliProfile; language: SiteLanguage }) {
  const t = copy[language];
  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const skills = getVerifiedSkills(profile);
  const verifiedCount = getVerifiedEvidence(profile).length;
  const evidences = [...profile.evidences].sort((first, second) => second.date.localeCompare(first.date));
  const profileUrl = new URL(profilePath(profile.username), siteOrigin).href;
  const links: { label: string; href: string; icon: LucideIcon }[] = [
    ...(profile.github ? [{ label: 'GitHub', href: githubProfileUrl(profile.github), icon: Github }] : []),
    ...(profile.links.linkedin ? [{ label: 'LinkedIn', href: profile.links.linkedin, icon: Linkedin }] : []),
    ...(profile.github ? [{ label: t.contributions, href: githubContributionsUrl(profile.github), icon: GitPullRequest }] : []),
  ];

  const copyLink = () => {
    navigator.clipboard?.writeText(profileUrl).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }, () => undefined);
  };

  return (
    <div lang={language} className="mx-auto w-full max-w-5xl" style={accentStyle(roleAccent(profile.role))}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 font-mono text-sm">
        <Link to={sitePaths.team[language]} className="inline-flex items-center gap-2 rounded border border-line px-4 py-2 text-muted transition hover:border-control hover:text-ink">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t.back}
        </Link>
        <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded border border-line px-4 py-2 text-muted transition hover:border-control hover:text-ink">
          {copied ? <Check aria-hidden="true" className="h-4 w-4 text-emerald-400" /> : <Link2 aria-hidden="true" className="h-4 w-4" />}
          <span aria-live="polite">{copied ? t.copied : t.share}</span>
        </button>
      </div>

      <header className="mb-8 rounded-xl border border-line bg-panel p-6 sm:p-8">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-accent/40 bg-canvas sm:h-28 sm:w-28">
            {imageFailed ? (
              <span aria-hidden="true" className="font-mono text-3xl font-bold text-accent">{Array.from(profile.displayName)[0]?.toUpperCase()}</span>
            ) : (
              <img src={profile.image} alt="" width={112} height={112} decoding="async" onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap justify-center gap-2 font-mono text-xs sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-accent">
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                Gallipoli ID · {profile.gid}
              </span>
              <span className="rounded-full border border-line px-3 py-1 text-muted">{roleLabel(profile.role, language)}</span>
            </div>
            <h1 className="mb-2 break-words font-mono text-3xl font-bold tracking-tight text-ink md:text-4xl">{profile.displayName}</h1>
            {profile.domains.length > 0 && <p lang="en" className="font-mono text-sm text-muted sm:text-base">{profile.domains.join(' · ')}</p>}
            {profile.bio && <p className="mt-4 max-w-2xl text-muted">{profile.bio}</p>}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          <section aria-labelledby="verified-skills" className="rounded-xl border border-line bg-panel p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="verified-skills" className="font-mono text-xl font-bold text-ink sm:text-2xl">{t.skills}</h2>
              <p className="font-mono text-xs text-muted">{t.skillsNote}</p>
            </div>
            {skills.length > 0 ? (
              <ul className="flex flex-wrap gap-3">
                {skills.map((skill) => (
                  <li key={skill} lang="en" className="inline-flex items-center gap-2 rounded-lg border border-line bg-canvas px-3.5 py-2 font-mono text-sm text-ink">
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-400" />
                    {skill}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-mono text-sm text-muted">{t.noSkills}</p>
            )}
          </section>

          <section aria-labelledby="evidence" className="rounded-xl border border-line bg-panel p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="evidence" className="font-mono text-xl font-bold text-ink sm:text-2xl">{t.evidence}</h2>
              {evidences.length > 0 && <p className="font-mono text-xs text-muted">{t.count(verifiedCount, evidences.length)}</p>}
            </div>
            {evidences.length > 0 ? (
              <ol className="space-y-4">
                {evidences.map((evidence) => <Evidence key={evidence.id} profile={profile} evidence={evidence} language={language} />)}
              </ol>
            ) : (
              <p className="rounded-lg border border-dashed border-line p-5 text-center font-mono text-sm text-muted">{t.noEvidence}</p>
            )}
          </section>
        </div>

        <aside className="min-w-0">
          <div className="space-y-6 rounded-xl border border-line bg-panel p-6 lg:sticky lg:top-24">
            {links.length > 0 && (
              <section aria-labelledby="profile-links">
                <h2 id="profile-links" className="mb-4 font-mono text-lg font-bold text-ink">{t.links}</h2>
                <ul className="space-y-3">
                  {links.map(({ label, href, icon: Icon }) => (
                    <li key={label}>
                      <ExternalAnchor href={href} label={t.opensInNewTab} className="flex w-full items-center gap-2 rounded border border-line px-4 py-3 font-mono text-sm text-muted transition hover:border-control hover:text-ink">
                        <Icon aria-hidden="true" className="h-4 w-4" />
                        <span className="flex-1">{label}</span>
                      </ExternalAnchor>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="id-record" className={links.length > 0 ? 'border-t border-line pt-6' : undefined}>
              <h2 id="id-record" className="mb-4 font-mono text-lg font-bold text-ink">{t.record}</h2>
              <dl className="space-y-2.5 font-mono text-xs">
                {[
                  [t.id, profile.gid],
                  [t.handle, `@${profile.username}`],
                  [t.proofs, String(verifiedCount)],
                  [t.spec, gallipoliIdSpec],
                ].map(([term, value]) => (
                  <div key={term} className="flex justify-between gap-4">
                    <dt className="text-muted">{term}</dt>
                    <dd className="text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function GallipoliIdPage() {
  const { username = '' } = useParams<{ username: string }>();
  const language = useSiteLanguage();
  const profile = getProfileByUsername(username);
  if (!profile) return <NotFound />;

  return (
    <main id="main-content" tabIndex={-1} className="px-4 pb-20 pt-28">
      <PageTransition>
        <GallipoliIdContent profile={profile} language={language} />
      </PageTransition>
    </main>
  );
}

export default GallipoliIdPage;
