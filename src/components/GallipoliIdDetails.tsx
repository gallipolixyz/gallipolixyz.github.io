import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Clock,
  ExternalLink,
  AlertCircle,
  Award,
  GitBranch,
  Terminal,
  BookOpen,
  Users,
  FileCheck2,
  Share2,
  Check,
  Linkedin,
  Github,
  Bug,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PageTransition } from './PageTransition';
import { getProfileByUsername, getVerifiedSkills } from '../data/gallipoliIds';
import { EvidenceType } from '../types/gallipoliId';

const getEvidenceIcon = (type: EvidenceType) => {
  switch (type) {
    case 'cve':
      return Bug;
    case 'open-source':
      return GitBranch;
    case 'challenge':
    case 'ctf':
      return Terminal;
    case 'mentorship':
      return Award;
    case 'session':
    case 'publication':
      return BookOpen;
    default:
      return Users;
  }
};

const getEvidenceBadgeStyle = (type: EvidenceType) => {
  switch (type) {
    case 'cve':
      return 'text-amber-400 border-amber-400/50 bg-amber-400/10';
    case 'mentorship':
      return 'text-purple-400 border-purple-400/50 bg-purple-400/10';
    case 'open-source':
      return 'text-green-400 border-green-400/50 bg-green-400/10';
    case 'challenge':
    case 'ctf':
      return 'text-red-400 border-red-400/50 bg-red-400/10';
    case 'session':
    case 'publication':
      return 'text-blue-400 border-blue-400/50 bg-blue-400/10';
    default:
      return 'text-custom-cyan border-custom-cyan/50 bg-custom-cyan/10';
  }
};

export function GallipoliIdDetails() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const profile = username ? getProfileByUsername(username) : undefined;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!profile) {
    return (
      <PageTransition>
        <div className="min-h-screen bg-black text-custom-cyan flex items-center justify-center px-4">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-custom-cyan/50 mx-auto mb-4" />
            <h1 className="text-2xl font-bold font-mono text-white mb-4">Gallipoli ID Not Found</h1>
            <p className="font-mono text-custom-cyan/70 mb-6">
              No verified Gallipoli ID record exists for this handle.
            </p>
            <Link
              to="/teams"
              className="click-ripple interactive-hover inline-flex items-center px-4 py-2 bg-custom-cyan/10 border border-custom-cyan/50 rounded font-mono text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Team
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  // Sistem tarafından sadece verified kanıtlardan türetilen skill listesi
  const verifiedSkills = getVerifiedSkills(profile);
  const verifiedCount = profile.evidences.filter((e) => e.status === 'verified').length;

  return (
    <PageTransition>
      <div className="min-h-screen bg-black text-custom-cyan pt-28 pb-20">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Üst Geri Dönüş Çubuğu */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8 flex items-center justify-between gap-4"
          >
            <button
              onClick={() => navigate('/teams')}
              className="click-ripple interactive-hover inline-flex items-center px-4 py-2 bg-custom-cyan/10 border border-custom-cyan/50 rounded font-mono text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Team
            </button>

            <button
              onClick={handleCopyUrl}
              className="click-ripple interactive-hover inline-flex items-center px-4 py-2 bg-white/5 border border-white/20 rounded font-mono text-sm text-white/80 hover:border-custom-cyan hover:text-custom-cyan transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-green-400" />
                  <span className="text-green-400">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 mr-2" />
                  <span>Share ID</span>
                </>
              )}
            </button>
          </motion.div>

          {/* 1. Kimlik Başlık Kartı */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/40 border border-custom-cyan/30 rounded-lg p-6 sm:p-8 backdrop-blur-sm mb-8"
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-custom-cyan/50 bg-black flex-shrink-0 shadow-[0_0_20px_rgba(0,255,255,0.15)]">
                <img
                  src={profile.image}
                  alt={profile.displayName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://ui-avatars.com/api/?name=' +
                      encodeURIComponent(profile.displayName) +
                      '&background=000&color=0ff';
                  }}
                />
              </div>

              <div className="flex-1 text-center sm:text-left min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-custom-cyan/15 border border-custom-cyan/50 rounded-full font-mono text-xs sm:text-sm text-custom-cyan">
                    <ShieldCheck className="w-4 h-4" />
                    GALLIPOLI ID • {profile.gid}
                  </span>
                  <span className="px-3 py-1 bg-white/5 border border-white/20 rounded-full font-mono text-xs text-white/80">
                    {profile.role}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-mono text-white tracking-tight mb-2 break-words">
                  {profile.displayName}
                </h1>

                {profile.domains.length > 0 && (
                  <p className="font-mono text-sm sm:text-base text-custom-cyan/80">
                    {profile.domains.join('  •  ')}
                  </p>
                )}
              </div>
            </div>
          </motion.section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sol / Ana Sütun */}
            <div className="lg:col-span-2 space-y-8">
              {/* 2. Otomatik Türetilen Verified Skills Bölümü */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-black/40 border border-custom-cyan/30 rounded-lg p-6 sm:p-8 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold font-mono text-white">
                    Verified Skills_
                  </h2>
                  <span className="text-xs font-mono text-custom-cyan/60">
                    Auto-derived from verified proofs
                  </span>
                </div>

                {verifiedSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {verifiedSkills.map((skill, index) => (
                      <div
                        key={index}
                        className="inline-flex items-center gap-2 px-3.5 py-2 bg-custom-cyan/10 border border-custom-cyan/40 rounded-lg font-mono text-sm text-white"
                      >
                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                        <span>{skill}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-sm text-custom-cyan/60">
                    No verified skills yet. Skills are unlocked automatically once a linked evidence passes review.
                  </p>
                )}
              </motion.section>

              {/* 3. Proof / Evidence Bölümü */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-black/40 border border-custom-cyan/30 rounded-lg p-6 sm:p-8 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold font-mono text-white">
                    Proof / Evidence_
                  </h2>
                  <span className="px-2.5 py-0.5 bg-white/5 border border-white/20 rounded font-mono text-xs text-white/70">
                    {verifiedCount} Verified / {profile.evidences.length} Total
                  </span>
                </div>

                {profile.evidences.length > 0 ? (
                  <div className="space-y-4">
                    {profile.evidences.map((item) => {
                      const EvidenceIcon = getEvidenceIcon(item.type);
                      const isInternalLink = item.proofUrl.startsWith('/');
                      const isVerified = item.status === 'verified';

                      return (
                        <div
                          key={item.id}
                          className={`p-5 bg-white/[0.02] border rounded-lg transition-all ${
                            isVerified
                              ? 'border-custom-cyan/30 hover:border-custom-cyan/70'
                              : 'border-yellow-500/30 hover:border-yellow-500/60'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono border rounded-full ${getEvidenceBadgeStyle(
                                  item.type
                                )}`}
                              >
                                <EvidenceIcon className="w-3.5 h-3.5" />
                                {item.type.toUpperCase()}
                              </span>

                              {isVerified ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-mono border border-green-400/40 bg-green-400/10 text-green-400 rounded-full">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  VERIFIED
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-mono border border-yellow-400/40 bg-yellow-400/10 text-yellow-400 rounded-full">
                                  <Clock className="w-3.5 h-3.5" />
                                  PENDING REVIEW
                                </span>
                              )}
                            </div>

                            <span className="text-xs font-mono text-custom-cyan/60">
                              {item.date}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold font-mono text-white mb-2">
                            {item.title}
                          </h3>

                          {item.skills.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {item.skills.map((s, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 bg-white/5 border border-white/15 rounded font-mono text-xs text-custom-cyan/80"
                                >
                                  #{s}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Kanıt Kaynağı ve Doğrulama İzi */}
                          <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                            {isInternalLink ? (
                              <Link
                                to={item.proofUrl}
                                className="inline-flex items-center gap-1.5 text-custom-cyan hover:text-white transition-colors"
                              >
                                <FileCheck2 className="w-3.5 h-3.5" />
                                <span>{item.proofLabel}</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            ) : (
                              <a
                                href={item.proofUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-custom-cyan hover:text-white transition-colors"
                              >
                                <FileCheck2 className="w-3.5 h-3.5" />
                                <span>{item.proofLabel}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}

                            {isVerified && item.verifiedBy ? (
                              <div className="flex items-center gap-2 text-white/60">
                                <span>
                                  Verified by: <span className="text-white/90">{item.verifiedBy}</span>
                                </span>
                                {item.verificationPrUrl && (
                                  <a
                                    href={item.verificationPrUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-green-400 hover:underline inline-flex items-center gap-0.5"
                                    title="View GitHub PR Audit Log"
                                  >
                                    (PR)
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            ) : (
                              <span className="text-yellow-400/80 inline-flex items-center gap-1">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Awaiting Mentor Approval
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-5 bg-white/[0.02] border border-dashed border-custom-cyan/25 rounded-lg text-center">
                    <p className="font-mono text-sm text-custom-cyan/60">
                      No evidence records submitted yet.
                    </p>
                  </div>
                )}
              </motion.section>
            </div>

            {/* Sağ Sütun: Links & Registry Metadata */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-black/40 border border-custom-cyan/30 rounded-lg p-6 backdrop-blur-sm sticky top-24 space-y-6"
              >
                <div>
                  <h3 className="text-xl font-bold font-mono text-white mb-4">Links_</h3>
                  <div className="space-y-3">
                    {profile.links.github && (
                      <a
                        href={profile.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="click-ripple interactive-hover w-full inline-flex items-center justify-between px-4 py-3 bg-custom-cyan/10 border border-custom-cyan/40 rounded font-mono text-sm text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Github className="w-4 h-4" />
                          GitHub
                        </span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    {profile.links.linkedin && (
                      <a
                        href={profile.links.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="click-ripple interactive-hover w-full inline-flex items-center justify-between px-4 py-3 bg-custom-cyan/10 border border-custom-cyan/40 rounded font-mono text-sm text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Linkedin className="w-4 h-4" />
                          LinkedIn
                        </span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    {profile.links.contributions && (
                      <Link
                        to={profile.links.contributions}
                        className="click-ripple interactive-hover w-full inline-flex items-center justify-between px-4 py-3 bg-white/5 border border-white/25 rounded font-mono text-sm text-white hover:bg-white/15 hover:border-custom-cyan transition-all"
                      >
                        <span className="inline-flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-custom-cyan" />
                          Gallipoli Contributions
                        </span>
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-custom-cyan/20">
                  <h4 className="text-sm font-bold font-mono text-white mb-3">
                    Identity Standard_
                  </h4>
                  <div className="space-y-2.5 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-custom-cyan/70">ID:</span>
                      <span className="text-white">{profile.gid}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-custom-cyan/70">Handle:</span>
                      <span className="text-white">@{profile.username}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-custom-cyan/70">Verified Proofs:</span>
                      <span className="text-green-400">{verifiedCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-custom-cyan/70">Spec:</span>
                      <span className="text-white">v0.1</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}