import { pageCopy } from '../data/siteCopy';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';
import { turkishGuide } from '../data/turkishGuide';
import { learningTracks, trackId } from '../data/programs';
import { Link } from 'react-router-dom';
import { beginnerGuide } from '../data/beginnerGuide';
import { Bug, Globe, Brain, Terminal, Target, Play, Users, BookOpen, ArrowRight, ShieldCheckIcon, Code, ShieldAlert } from 'lucide-react';
import { ScrollAnimation } from './ScrollAnimation';
import { accentStyle } from '../utils/accent';

const trackIcons = { Bug, Globe, ShieldAlert, Terminal, Target, Code, Brain, ShieldCheckIcon };
const TrackCard = ({ track, index, language }: { track: (typeof learningTracks)[number], index: number, language: SiteLanguage }) => {
  const Icon = trackIcons[track.icon];
  const tr = language === 'tr';
  const content = tr ? track.tr : track;
  const guide = tr ? turkishGuide : beginnerGuide;
  return (
  <ScrollAnimation
    direction={index % 2 === 0 ? 'left' : 'right'}
    delay={0.10 * (index + 1)}
  >
    <div
      id={trackId(track)}
      style={accentStyle(track.accent)}
      className="scroll-mt-28 bg-panel border border-line rounded-lg p-6 pl-7 backdrop-blur-sm hover:bg-accent/10 hover:border-control transition-all duration-300"

    >
      <span className="absolute inset-y-0 left-0 w-1 bg-panel" />
      <div className="flex items-center mb-4">
        <div className="mr-3 shrink-0 rounded-lg border border-line bg-panel p-2">
          <Icon className="w-6 h-6 text-accent" />
        </div>
        <h3 className="text-xl font-bold text-ink">{content.title}</h3>
      </div>
      <p className="font-mono text-zinc-300 mb-4">{content.description}</p>
      <div className="grid grid-cols-2 gap-2">
        {content.topics.map((topic, topicIndex) => (
          <div key={topicIndex} className="flex items-center text-sm">
            <Play className="w-3 h-3 shrink-0 text-accent mr-2" />
            <span className="font-mono text-accent/80">{topic}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">{content.outcome}</p>
      <Link to={`${guide.path}#${track.section}`} hrefLang={language} className="mt-4 inline-block text-brand underline" data-track="guide_start" data-placement="program_track">
        {tr ? "Bu kaynaklarla başla" : "Start with these resources"}<span className="sr-only">{tr ? ` · ${content.title}` : ` for ${content.title}`}</span>
      </Link>
    </div>
  </ScrollAnimation>
  );
};

export function Programs({ language = 'en' }: { language?: SiteLanguage }) {
  const tr = language === 'tr';
  const copy = pageCopy[language].programs;
  return (
    <div className="min-h-screen bg-canvas text-ink pt-12 pb-20">
      <div className="container mx-auto px-4">
        <ScrollAnimation>
          <header className="page-masthead mb-12 sm:mb-16">
            <h1 className="mb-4 text-4xl font-bold md:text-5xl">{copy.title}</h1>
            <div className="mx-auto max-w-2xl font-mono text-base sm:text-lg">
              <p className="mb-5 leading-relaxed text-muted">
                {copy.intro}
              </p>
              <p>
                <Link to={tr ? turkishGuide.path : beginnerGuide.path} className="group inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-emerald-400 transition-colors hover:border-emerald-300 hover:bg-emerald-400/20 hover:text-emerald-300">
                  {tr ? "Nereden başlayayım?" : "Start with the beginner guide"}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </p>
              <Link to={`${sitePaths.programs[language]}#career`} className="mt-4 inline-block text-brand underline">{tr ? "Kariyer programına göz at" : "Explore the Career Matching Program"}</Link>
            </div>
          </header>
        </ScrollAnimation>

        <section className="mb-20">
          <ScrollAnimation delay={0.1}>
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">{tr ? "Bir konu seç" : "Pick a topic"}</h2>
          </ScrollAnimation>
          <div className="grid gap-8 overflow-hidden">
            {learningTracks.map((track, index) => (
              <TrackCard key={index} track={track} index={index} language={language} />
            ))}
          </div>
        </section>

        <ScrollAnimation direction="up" delay={0.2}>
          <section className="mb-20 bg-panel rounded-xl p-8 backdrop-blur-sm">
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">{tr ? "Beraber nasıl öğreniyoruz?" : "How we learn together"}</h2>
            <div className="max-w-3xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div style={accentStyle('violet')} className="flex flex-col items-center text-center p-6">
                  <div className="mb-4 rounded-xl border border-line bg-panel p-3">
                    <Users className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-ink">{tr ? "Aklına takılanı sor" : "Bring a question"}</h3>
                  <p className="font-mono text-zinc-300">
                    {tr ? "Bir yayına katıl ya da kaydını izle. Aklına takılan bir yer olursa gruba sor." : "Join a live session or watch a recording. If something still doesn’t make sense, ask about it in the group."}
                  </p>
                </div>
                <div style={accentStyle('amber')} className="flex flex-col items-center text-center p-6">
                  <div className="mb-4 rounded-xl border border-line bg-panel p-3">
                    <BookOpen className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-ink">{tr ? "Vaktin olduğunda dene" : "Try it at your own pace"}</h3>
                  <p className="font-mono text-zinc-300">
                    {tr ? "Bir makale oku, bir kayıt izle ya da izinli bir eğitim ortamında bir alıştırmayı dene." : "Read an article, watch a workshop or try an exercise in an authorized lab whenever you have time."}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </ScrollAnimation>

        <ScrollAnimation direction="up" delay={0.2}>
          <section className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">{tr ? "Şu sıralar neyle uğraşıyorsun?" : "What are you working on?"}</h2>
            <p className="font-mono text-zinc-300 mb-8 max-w-2xl mx-auto">
              {tr ? "İlk sorunu sorabilir ya da uğraşırken öğrendiğin bir şeyi paylaşabilirsin." : "Bring a first question or share what you learned along the way."}
            </p>
            <a
              href="https://t.me/gallipolixyz"
              target="_blank"
              rel="noopener noreferrer"
              className="click-ripple interactive-hover group inline-flex items-center px-8 py-4 bg-brand/10 border-2 border-line rounded-lg font-mono text-lg text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all duration-300"
            >
              {tr ? "Telegram’da konuşalım" : "Come talk on Telegram"}
              <ArrowRight className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" />
            </a>
          </section>
        </ScrollAnimation>
      </div>
    </div>
  );
}
