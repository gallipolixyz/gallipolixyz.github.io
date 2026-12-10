import { pageCopy } from '../data/siteCopy';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';
import { ApplicationForm } from './ApplicationForm';
import { careerApplicationLink, careerInquiryLink, contactEmail } from '../data/career';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Mail,
  Briefcase,
  Mic,
  Send,
  Copy,
  Check,
  Sparkles,
  MessageSquare,
  ChevronRight,
  Radio
} from 'lucide-react';
import { accentStyle, type Accent } from '../utils/accent';

export type ContactTab = 'contact' | 'career' | 'guest';

export function Contact({ language = 'en', activeTab = 'contact', endpoint, staticView = false }: {
  language?: SiteLanguage;
  activeTab?: ContactTab;
  endpoint?: string;
  staticView?: boolean;
}): React.ReactElement {
  const tr = language === 'tr';
  const copy = pageCopy[language].contact;
  const path = sitePaths.contact[language];
  const [copyStatus, setCopyStatus] = useState('');
  const copiedLabel = tr ? 'Adres kopyalandı.' : 'Email copied.';
  const copied = copyStatus === copiedLabel;

  const emailAddress = contactEmail;
  const guestEmail = `mailto:${emailAddress}?subject=${encodeURIComponent(tr ? 'Gelibolu konuşma önerisi' : 'Gallipoli guest speaker proposal')}&body=${encodeURIComponent(tr ? 'Konu:\nKimler için:\nNasıl bir yayın düşündün:\nKendinden kısaca bahset:\n' : 'Topic:\nAudience:\nFormat:\nAbout the speaker:\n')}`;
  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyStatus(copiedLabel);
    } catch {
      setCopyStatus(tr ? `Bu adresi kopyalayabilirsin: ${emailAddress}` : `Copy this address: ${emailAddress}`);
    }
  }

  const tabs: { id: ContactTab; label: string; icon: typeof Mail; accent: Accent }[] = [
    { id: 'contact', label: tr ? 'Bize e-postadan ulaşabilirsin' : 'Contact', icon: Mail, accent: 'cyan' },
    { id: 'career', label: tr ? 'Kariyer' : 'Career', icon: Briefcase, accent: 'amber' },
    { id: 'guest', label: tr ? 'Konuşma önerisi' : 'Be a Guest', icon: Mic, accent: 'violet' },
  ];
  const activeAccent = tabs.find((tab) => tab.id === activeTab)?.accent ?? 'cyan';

  return (
    <div className="min-h-screen bg-canvas text-ink pt-28 pb-20 px-4" data-static-contact={staticView ? "" : undefined}>
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <header className="page-masthead mb-8">
          <motion.h1
            initial={staticView ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-5xl font-bold font-mono tracking-tight text-ink mb-4"
          >
            {copy.title}
          </motion.h1>
          <motion.p
            initial={staticView ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-muted font-mono text-sm md:text-base max-w-2xl mx-auto leading-relaxed"
          >
            {copy.intro}
          </motion.p>
        </header>

        {/* Tab Buttons */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto mb-10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                to={tab.id === 'contact' && !staticView ? path : `${path}#${tab.id}`}
                aria-current={isActive && !staticView ? 'location' : undefined}
                data-contact-tab={tab.id}
                style={accentStyle(tab.accent)}
                className={`flex flex-col items-center justify-center py-4 px-1 sm:px-6 rounded-xl text-xs sm:font-mono sm:text-base transition-all duration-300 relative group border ${
                  isActive
                    ? 'border-accent bg-panel text-accent'
                    : 'border-line bg-panel text-zinc-400 hover:text-accent hover:border-control hover:bg-accent/5'
                }`}
              >
                <Icon
                  size={20}
                  className={`mb-2 transition-transform duration-300 group-hover:scale-110 ${
                    isActive ? 'text-accent' : 'text-accent/70'
                  }`}
                />
                <span className="break-words text-center font-medium sm:tracking-wide">{tab.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Main Content Card */}
        <div style={accentStyle(activeAccent)} className="rounded-2xl border border-line bg-panel backdrop-blur-md p-6 sm:p-10 relative overflow-hidden">
          {/* Subtle Ambient Background Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-panel rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-panel rounded-full blur-3xl pointer-events-none" />

          <AnimatePresence mode="wait" initial={!staticView}>
            {/* TAB 1: CONTACT */}
            {(staticView || activeTab === 'contact') && (
              <motion.div
                key="contact-tab" id="contact" data-contact-panel="contact" style={accentStyle("cyan")}
                initial={staticView ? false : { opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold font-mono text-accent mb-2">
                    {tr ? "Bize e-posta yaz" : "Write to us"}
                  </h2>
                  <p className="text-zinc-300 font-mono text-sm sm:text-base leading-relaxed">
                    {tr ? "Aklındaki soruyu, beraber yapabileceğimiz bir etkinliği ya da bize söylemek istediğin bir şeyi yaz." : "Write to us with a question, a suggestion or an idea for something we could do together."}
                  </p>
                </div>

                {/* Email Box Card */}
                <div className="rounded-2xl border border-line bg-panel p-8 sm:p-10 text-center relative overflow-hidden group hover:border-control transition-all duration-300">
                  <div className="w-14 h-14 rounded-full border border-line bg-panel flex items-center justify-center mx-auto mb-4 text-accent group-hover:scale-105 transition-transform duration-300">
                    <Mail size={24} className="text-accent" />
                  </div>

                  <span className="block text-xs font-mono tracking-widest text-accent uppercase mb-2">
                    {tr ? "E-posta adresimiz" : "Email address"}
                  </span>

                  <div className="text-xl sm:text-2xl md:text-3xl font-mono font-semibold text-accent tracking-wider mb-6 selection:bg-accent selection:text-black">
                    {emailAddress}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4">
                    <a
                      href={`mailto:${emailAddress}`}
                        className="px-7 py-3.5 rounded-lg border border-accent bg-panel text-ink hover:border-white hover:bg-accent/35 font-mono text-sm sm:text-base font-semibold flex items-center gap-2.5 transition-all duration-300"
                    >
                      <Send size={18} />
                      <span>{tr ? "E-posta gönder" : "Send an email"}</span>
                    </a>

                    {!staticView && <button
                      onClick={handleCopyEmail}
                      className="px-7 py-3.5 rounded-lg border border-line bg-black/40 text-accent/90 hover:border-control hover:bg-accent/10 hover:text-accent font-mono text-sm sm:text-base font-medium flex items-center gap-2.5 transition-all duration-300"
                    >
                      {copied ? (
                        <>
                          <Check size={18} className="text-accent animate-pulse" />
                          <span>{tr ? "Kopyalandı!" : "Copied!"}</span>
                        </>
                      ) : (
                        <>
                          <Copy size={18} />
                          <span>{tr ? "Adresi kopyala" : "Copy email address"}</span>
                        </>
                      )}
                    </button>}
                  </div>
                </div>

                {/* Sub Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-xl border border-line bg-panel p-5 hover:border-control transition-colors">
                    <div className="flex items-center gap-2 mb-2 text-accent font-mono font-semibold text-base">
                      <Sparkles size={18} className="text-accent" />
                      <span>{tr ? "Birlikte ne yapabiliriz?" : "What could we do together?"}</span>
                    </div>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                      {tr ? "Bir etkinlik, atölye ya da sponsorluk fikrin varsa anlat." : "Tell us about an event, workshop or sponsorship idea."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-line bg-panel p-5 hover:border-control transition-colors">
                    <div className="flex items-center gap-2 mb-2 text-accent font-mono font-semibold text-base">
                      <MessageSquare size={18} className="text-accent" />
                      <span>{tr ? "Kafana ne takıldı?" : "What’s on your mind?"}</span>
                    </div>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                      {tr ? "Topluluğa katılmak ya da bir kaynak hakkında soru sormak istersen bize yaz." : "Ask about joining the community or using one of our resources."}
                    </p>
                  </div>
                </div>

                {/* Response Time Alert */}
                <div className="rounded-xl border border-line bg-panel p-4 text-center">
                  <p className="text-zinc-400 font-mono text-xs sm:text-sm">
                    {tr ? 'Genelde 24–48 saat içinde dönüyoruz. Belirli bir tarihe yetişmesi gereken bir konuysa e-postanın başlığına yaz.' : 'We usually reply within 24–48 hours. If there’s a date we should know about, put it in the subject line.'}
                  </p>
                </div>
              </motion.div>
            )}

            {/* TAB 2: CAREER */}
            {(staticView || activeTab === 'career') && (
              <motion.div
                key="career-tab" id="career" data-contact-panel="career" style={{ ...accentStyle("amber"), scrollMarginTop: "7rem" }}
                initial={staticView ? false : { opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold font-mono text-accent mb-2">
                    {tr ? "Kariyer eşleştirme programı" : "Career Matching Program"}
                  </h2>
                  <p className="text-zinc-300 font-mono text-sm sm:text-base leading-relaxed">
                    {tr ? "Siber güvenlikte ne yapmak istediğini anlat. Ekibimiz başvurunu okur, uygun bir rol bulursak sana e-postayla ulaşırız." : "Tell us what you’d like to do in cybersecurity. We read your application and email you if we find a role that fits."}
                  </p>
                </div>

                {/* Candidate & Companies Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-line bg-panel p-5 hover:border-control transition-colors">
                    <h3 className="text-accent font-mono font-bold text-base mb-2">
                      {tr ? "İş arıyorsan" : "If you’re looking for work"}
                    </h3>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                      {tr ? "Daha önce neler yaptığını ve bundan sonra ne yapmak istediğini anlat. İstersen CV’ni ya da portföyünü ekle." : "Tell us what you’ve worked on and what you’d like to do next. You can include a portfolio or CV."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-line bg-panel p-5 hover:border-control transition-colors">
                    <h3 className="text-accent font-mono font-bold text-base mb-2">
                      {tr ? "Ekip kuruyorsan" : "If you’re hiring"}
                    </h3>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                      {tr ? "Ekibinin neye ihtiyacı olduğunu ve aradığın kişinin ne yapacağını bize anlat." : "Tell us what your team needs and what the person would work on."}
                    </p>
                  </div>
                </div>

                {/* How It Works Container */}
                <div className="rounded-xl border border-line bg-panel p-6 sm:p-7">
                  <span className="block text-xs font-mono tracking-widest text-accent uppercase mb-4">
                    {tr ? "Bundan sonra ne oluyor?" : "What happens next?"}
                  </span>

                  <div className="space-y-3 font-mono text-sm text-zinc-300">
                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <span>{tr ? "Formdan bize neler yaptığını ve ne aradığını anlat." : "Tell us what you’ve done and what you’re looking for."}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <span>{tr ? "Ekibimiz başvurunu okur." : "Our team reads your application."}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <span>{tr ? "Şirketlerin hangi roller için ekip kurduğuna bakarız." : "We look at the roles companies are trying to fill."}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        4
                      </span>
                      <span>{tr ? "Uygun bir rol bulursak sana e-posta yazarız." : "If we find a role that might fit, we’ll email you."}</span>
                    </div>
                  </div>
                </div>

                {endpoint && <ApplicationForm endpoint={endpoint} type="career" language={language} />}
                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {!endpoint && <a
                    href={tr ? `mailto:${emailAddress}?subject=${encodeURIComponent("Gelibolu kariyer başvurusu")}` : careerApplicationLink}
                    className="px-7 py-3.5 rounded-lg border border-accent bg-panel text-ink hover:border-white hover:bg-accent/35 font-mono text-sm sm:text-base font-semibold flex items-center gap-2.5 transition-all duration-300"
                  >
                    <Mail size={18} />
                    <span>{tr ? "Başvuruna e-postayla başla" : "Start application by email"}</span>
                  </a>}

                  <Link
                    to={`${sitePaths.programs[language]}#career`}
                    className="px-7 py-3.5 rounded-lg border border-line bg-black/40 text-accent/90 hover:border-control hover:bg-accent/10 hover:text-accent font-mono text-sm sm:text-base font-medium flex items-center gap-1.5 transition-all duration-300"
                  >
                    <span>{tr ? "Kariyer programına göz at" : "See how the career program works"}</span>
                    <ChevronRight size={18} />
                  </Link>
                </div>
                <p className="text-sm text-zinc-400">
                  {tr ? "Başvuruyla ilgili sorun mu var?" : "Need help applying?"} <a href={careerInquiryLink} className="text-accent underline">{tr ? "Bize yaz" : "Email the team"}</a>.
                </p>
              </motion.div>
            )}

            {/* TAB 3: BE A GUEST */}
            {(staticView || activeTab === 'guest') && (
              <motion.div
                key="guest-tab" id="guest" data-contact-panel="guest" style={{ ...accentStyle("violet"), scrollMarginTop: "7rem" }}
                initial={staticView ? false : { opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold font-mono text-accent mb-2">
                    {tr ? "Bizimle ne konuşmak isterdin?" : "Have an idea for a talk?"}
                  </h2>
                  <p className="text-zinc-300 font-mono text-sm sm:text-base leading-relaxed">
                    {tr ? "Yeni öğrendiğin bir şeyi ya da uzun zamandır kafana takılan bir konuyu anlat. Bir fikirle gelmen yeter, gerisini beraber konuşuruz." : "Tell us what you’d like to share and who it would help. An idea is enough to get started."}
                  </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-line bg-panel p-5 hover:border-control transition-colors">
                    <div className="flex items-center gap-2 mb-2 text-accent font-mono font-bold text-base">
                      <Radio size={18} className="text-accent" />
                      <span>{tr ? "Konun ne olsun?" : "Bring a topic"}</span>
                    </div>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                      {tr ? "İster üzerinde çalıştığın bir araştırmayı anlat, ister seni meraklandıran bir sorudan başla." : "Bring something you’ve been researching or a question you keep coming back to."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-line bg-panel p-5 hover:border-control transition-colors">
                    <div className="flex items-center gap-2 mb-2 text-accent font-mono font-bold text-base">
                      <Mic size={18} className="text-accent" />
                      <span>{tr ? "Kimlere hitap edelim?" : "Who is it for?"}</span>
                    </div>
                    <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                      {tr ? "Yeni başlayanlara mı seslenmek istersin, bu alanda çalışanlara mı? İkisi de olabilir." : "Is it for beginners, people already working on the topic, or both?"}
                    </p>
                  </div>
                </div>

                {/* How It Works Container */}
                <div className="rounded-xl border border-line bg-panel p-6 sm:p-7">
                  <span className="block text-xs font-mono tracking-widest text-accent uppercase mb-4">
                    {tr ? "Bundan sonra ne oluyor?" : "What happens next?"}
                  </span>

                  <div className="space-y-3 font-mono text-sm text-zinc-300">
                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <span>{tr ? "Konunu kısaca yaz, kendinden de biraz bahset." : "Give us a short outline and tell us a little about yourself."}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <span>{tr ? "Ekibimiz önerini okur." : "Our team reads your proposal."}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        3
                      </span>
                      <span>{tr ? "Uygun olursa günü ve yayın yerini beraber belirler, kısa bir yayın provası yaparız." : "If it’s a fit, we’ll pick a date and do a quick tech check together."}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full border border-line text-accent text-xs flex items-center justify-center shrink-0 mt-0.5">
                        4
                      </span>
                      <span>{tr ? "Sonra yayında seninle buluşuruz." : "Then we’ll see you on the stream."}</span>
                    </div>
                  </div>
                </div>

                {endpoint && <ApplicationForm endpoint={endpoint} type="guest" language={language} />}
                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href={guestEmail}
                    className="px-7 py-3.5 rounded-lg border border-line bg-black/40 text-accent/90 hover:border-control hover:bg-accent/10 hover:text-accent font-mono text-sm sm:text-base font-medium flex items-center gap-2.5 transition-all duration-300"
                  >
                    <Mail size={18} />
                    <span>{tr ? "Fikrini e-postayla gönder" : "Send your talk idea by email"}</span>
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p role="status" className="mt-4 text-sm text-muted">{copyStatus}</p>
        <section id="application-data" className="mt-10 scroll-mt-24 text-sm text-muted">
          <h2 className="mb-2 text-lg font-semibold text-ink">{tr ? "Başvuru bilgilerini nasıl kullanıyoruz?" : "How we use application information"}</h2>
          <p>{tr ? "Bilgilerini başvurunu değerlendirmek ve sana dönmek için kullanıyoruz. Bir sorun varsa" : "We use your details to review your application and get back to you. If you have a question,"} <a className="text-brand underline" href={`mailto:${emailAddress}`}>{tr ? "bize yaz" : "email the team"}</a>.</p>
        </section>
      </div>
    </div>
  );
}
