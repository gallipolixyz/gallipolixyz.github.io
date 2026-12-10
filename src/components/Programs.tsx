import { Bug, Globe, Brain, Terminal, Target, Play, Users, BookOpen, ArrowRight, ShieldCheckIcon, Code, ShieldAlert } from 'lucide-react';
import { ScrollAnimation } from './ScrollAnimation';

import { learningTracks } from '../data/programs';

const trackIcons = { Bug, Globe, ShieldAlert, Terminal, Target, Code, Brain, ShieldCheckIcon };

const TrackCard = ({ track }: { track: (typeof learningTracks)[number] }) => {
  const Icon = trackIcons[track.icon];
  return (
  <article className="rounded-lg border border-custom-cyan/30 bg-custom-cyan/5 p-6">
    <div className="mb-4 flex items-center">
      <Icon className="mr-3 h-8 w-8 text-custom-cyan" />
      <h3 className="text-xl font-bold">{track.title}</h3>
    </div>
    <p className="mb-4 font-mono text-custom-cyan/80">{track.description}</p>
    <ul className="grid gap-2 sm:grid-cols-2">
      {track.topics.map((topic) => (
        <li key={topic} className="flex items-center text-sm">
          <Play className="mr-2 h-3 w-3 shrink-0 text-custom-cyan" />
          <span className="font-mono text-custom-cyan/80">{topic}</span>
        </li>
      ))}
    </ul>
  </article>
  );
};

export function Programs() {
  return (
    <div className="min-h-screen bg-black text-custom-cyan py-20">
      <div className="container mx-auto px-4">
        <ScrollAnimation>
          <section className="mb-20">
            <h1 className="text-4xl md:text-5xl font-bold mb-8 text-center">Programs_</h1>
            <div className="max-w-3xl mx-auto text-lg font-mono">
              <p className="mb-6 text-custom-cyan/90">
                Welcome to Gallipoli's learning ecosystem. Our programs are designed by hackers, for hackers, focusing on practical skills and real-world application. Whether you're taking your first steps in cybersecurity or advancing your expertise, you'll find your path here.
              </p>
            </div>
          </section>
        </ScrollAnimation>

        <section className="mb-20">
          <ScrollAnimation delay={0.1}>
            <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">Learning Tracks_</h2>
          </ScrollAnimation>
          <div className="grid gap-8 overflow-hidden">
            {learningTracks.map((track) => (
              <TrackCard key={track.title} track={track} />
            ))}
          </div>
        </section>

        <ScrollAnimation direction="up" delay={0.2}>
          <section className="mb-20 bg-custom-cyan/5 rounded-xl p-8 backdrop-blur-sm">
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">How It Works_</h2>
            <div className="max-w-3xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col items-center text-center p-6">
                  <Users className="w-12 h-12 text-custom-cyan mb-4" />
                  <h3 className="text-xl font-bold mb-3">Community-Led Learning</h3>
                  <p className="font-mono text-custom-cyan/80">
                    Join live sessions, watch recordings, and learn from experienced community members. Share your knowledge and grow together.
                  </p>
                </div>
                <div className="flex flex-col items-center text-center p-6">
                  <BookOpen className="w-12 h-12 text-custom-cyan mb-4" />
                  <h3 className="text-xl font-bold mb-3">Flexible Format</h3>
                  <p className="font-mono text-custom-cyan/80">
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
            <p className="font-mono text-custom-cyan/90 mb-8 max-w-2xl mx-auto">
              Join our community of ethical hackers and start your journey in cybersecurity. No prior experience required—just bring your curiosity and determination.
            </p>
            <a
              href="https://t.me/gallipolixyz"
              target="_blank"
              rel="noopener noreferrer"
              className="click-ripple interactive-hover group inline-flex items-center px-8 py-4 bg-custom-cyan/10 border-2 border-custom-cyan/50 rounded-lg font-mono text-lg text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all duration-300"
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
