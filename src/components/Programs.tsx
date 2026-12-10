import { learningTracks } from '../data/programs';
import { Link } from 'react-router-dom';
import { beginnerGuide } from '../data/beginnerGuide';
import { Bug, Globe, Brain, Terminal, Target, Play, Users, BookOpen, ArrowRight, ShieldCheckIcon, Code, ShieldAlert } from 'lucide-react';
import { ScrollAnimation } from './ScrollAnimation';
import { accentStyle } from '../utils/accent';

const trackIcons = { Bug, Globe, ShieldAlert, Terminal, Target, Code, Brain, ShieldCheckIcon };
const TrackCard = ({ track, index }: { track: (typeof learningTracks)[number], index: number }) => {
  const Icon = trackIcons[track.icon];
  return (
  <ScrollAnimation
    direction={index % 2 === 0 ? 'left' : 'right'}
    delay={0.10 * (index + 1)}
  >
    <div
      style={accentStyle(track.accent)}
      className="bg-panel border border-line rounded-lg p-6 pl-7 backdrop-blur-sm hover:bg-accent/10 hover:border-control transition-all duration-300"

    >
      <span className="absolute inset-y-0 left-0 w-1 bg-panel" />
      <div className="flex items-center mb-4">
        <div className="mr-3 shrink-0 rounded-lg border border-line bg-panel p-2">
          <Icon className="w-6 h-6 text-accent" />
        </div>
        <h3 className="text-xl font-bold text-ink">{track.title}</h3>
      </div>
      <p className="font-mono text-zinc-300 mb-4">{track.description}</p>
      <div className="grid grid-cols-2 gap-2">
        {track.topics.map((topic, topicIndex) => (
          <div key={topicIndex} className="flex items-center text-sm">
            <Play className="w-3 h-3 shrink-0 text-accent mr-2" />
            <span className="font-mono text-accent/80">{topic}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">{track.outcome}</p>
      <Link to={`${beginnerGuide.path}#${track.section}`} className="mt-4 inline-block text-brand underline" data-track="guide_start" data-placement="program_track">
        Explore the learning resources<span className="sr-only"> for {track.title}</span>
      </Link>
    </div>
  </ScrollAnimation>
  );
};

export function Programs() {
  return (
    <div className="min-h-screen bg-canvas text-ink pt-12 pb-20">
      <div className="container mx-auto px-4">
        <ScrollAnimation>
          <header className="page-masthead mb-12 sm:mb-16">
            <h1 className="mb-4 text-4xl font-bold md:text-5xl">Programs_</h1>
            <div className="mx-auto max-w-2xl font-mono text-base sm:text-lg">
              <p className="mb-5 leading-relaxed text-muted">
                Welcome to Gallipoli's learning ecosystem. Our programs are designed by hackers, for hackers, focusing on practical skills and real-world application. Whether you're taking your first steps in cybersecurity or advancing your expertise, you'll find your path here.
              </p>
              <p>
                <Link to={beginnerGuide.path} className="group inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-emerald-400 transition-colors hover:border-emerald-300 hover:bg-emerald-400/20 hover:text-emerald-300">
                  {beginnerGuide.title}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </p>
              <Link to="/programs/#career" className="mt-4 inline-block text-brand underline">Explore the Career Matching Program</Link>
            </div>
          </header>
        </ScrollAnimation>

        <section className="mb-20">
          <ScrollAnimation delay={0.1}>
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">Learning Tracks_</h2>
          </ScrollAnimation>
          <div className="grid gap-8 overflow-hidden">
            {learningTracks.map((track, index) => (
              <TrackCard key={index} track={track} index={index} />
            ))}
          </div>
        </section>

        <ScrollAnimation direction="up" delay={0.2}>
          <section className="mb-20 bg-panel rounded-xl p-8 backdrop-blur-sm">
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">How It Works_</h2>
            <div className="max-w-3xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div style={accentStyle('violet')} className="flex flex-col items-center text-center p-6">
                  <div className="mb-4 rounded-xl border border-line bg-panel p-3">
                    <Users className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-ink">Community-Led Learning</h3>
                  <p className="font-mono text-zinc-300">
                    Join live sessions, watch recordings, and learn from experienced community members. Share your knowledge and grow together.
                  </p>
                </div>
                <div style={accentStyle('amber')} className="flex flex-col items-center text-center p-6">
                  <div className="mb-4 rounded-xl border border-line bg-panel p-3">
                    <BookOpen className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-ink">Flexible Format</h3>
                  <p className="font-mono text-zinc-300">
                    Learn at your own pace with async content, recorded workshops, and hands-on labs. Access resources 24/7.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </ScrollAnimation>

        <ScrollAnimation direction="up" delay={0.2}>
          <section className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">Ready to Start?_</h2>
            <p className="font-mono text-zinc-300 mb-8 max-w-2xl mx-auto">
              Join our community of ethical hackers and start your journey in cybersecurity. No prior experience required—just bring your curiosity and determination.
            </p>
            <a
              href="https://t.me/gallipolixyz"
              target="_blank"
              rel="noopener noreferrer"
              className="click-ripple interactive-hover group inline-flex items-center px-8 py-4 bg-brand/10 border-2 border-line rounded-lg font-mono text-lg text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all duration-300"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" />
            </a>
          </section>
        </ScrollAnimation>
      </div>
    </div>
  );
}
