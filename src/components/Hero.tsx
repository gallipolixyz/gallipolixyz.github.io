import React from 'react';

import { useEffect, useState } from 'react';
import { communityTagline } from '../data/community';
import { telegramUrl } from '../data/communityChannels';
import { beginnerGuide } from '../data/beginnerGuide';
import { turkishGuide } from '../data/turkishGuide';

export function Hero({ language = 'en' }: { language?: 'tr' | 'en' }): React.ReactElement {
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPlaying(!preference.matches);
    update();
    setReady(true);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  const tr = language === 'tr';
  return (
    <section id="hero" className="relative isolate flex min-h-[min(70svh,42rem)] items-center overflow-hidden px-5 py-10 sm:px-8 sm:py-16">
      <img src="/assets/scene-poster.webp" alt="" className="absolute inset-0 -z-30 h-full w-full object-cover" />
      {playing && <video aria-hidden="true" muted autoPlay loop playsInline poster="/assets/scene-poster.webp" src="/assets/scene.mp4" className="absolute inset-0 -z-20 h-full w-full object-cover" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/[0.94] via-black/[0.77] to-black/[0.45]" />
      <div className="mx-auto w-full max-w-6xl">
        <p lang="en" className="mb-3 font-mono text-sm text-brand">{communityTagline}</p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
          {tr ? 'Siber güvenliği beraber öğreniyoruz.' : 'Let’s learn cybersecurity together.'}
        </h1>
        <p className="mb-5 mt-4 max-w-xl leading-relaxed text-ink sm:text-lg">{tr ? 'Siber güvenlikte kafana takılan bir şey varsa, gel beraber bakalım. Biz de böyle öğreniyoruz. Biri bir soru soruyor, biri denediğini anlatıyor, derken hepimiz bir şey öğreniyoruz.' : 'Got a cybersecurity question? Let’s look at it together. That’s how we learn here. Someone asks a question, someone shares what they tried, and we all learn something.'}</p>
        <div className="flex flex-wrap gap-2">
          <a className="brand-action inline-flex min-h-11 items-center rounded-lg px-4 py-2 font-semibold" href={telegramUrl} data-track="join_click" data-placement="hero">
            {tr ? 'Telegram’da bize katıl' : 'Come join us on Telegram'}
          </a>
          <a className="inline-flex min-h-11 items-center rounded-lg border border-control bg-canvas/90 px-4 py-2 font-semibold" href={tr ? turkishGuide.path : beginnerGuide.path}>
            {tr ? 'Nereden başlayayım?' : 'Open the beginner guide'}
          </a>
        </div>
      </div>
      {ready && <button type="button" className="absolute bottom-3 right-3 rounded-lg border border-control bg-canvas px-3 py-2 text-xs motion-reduce:hidden" onClick={() => setPlaying(!playing)}>
        {playing ? (tr ? 'Videoyu duraklat' : 'Pause background video') : (tr ? 'Videoyu oynat' : 'Play background video')}
      </button>}
    </section>
  );
}
