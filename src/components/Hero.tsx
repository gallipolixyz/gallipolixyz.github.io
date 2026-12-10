import { articlePath } from '../data/routes';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { blogs } from '../data/blogs';
import { communityDescription, communityTagline } from '../data/community';
import { telegramUrl } from '../data/communityChannels';

export function Hero() {
  const [playVideo, setPlayVideo] = useState(false);
  const latestBlog = blogs[0];

  return (
    <section id="hero" className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-hidden px-4 py-20 text-center">
      {playVideo ? (
        <video
          aria-hidden="true"
          src="/assets/scene.mp4"
          poster="/assets/scene-poster.webp"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      ) : (
        <img src="/assets/scene-poster.webp" alt="" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 -z-10 bg-black/80" />
      <h1 className="text-5xl font-bold text-custom-cyan sm:text-6xl md:text-8xl">GALLIPOLI</h1>
      <p className="mt-5 font-mono text-lg text-white md:text-2xl">{communityTagline}</p>
      <p className="mt-5 max-w-xl text-lg text-white">
        {communityDescription.en}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 font-mono">
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-custom-cyan bg-black px-5 py-3 hover:text-white">
          Join on Telegram
        </a>
        <Link to="/tr/" lang="tr" hrefLang="tr" className="underline hover:text-white">Türkçe</Link>
        <Link to="/events/" className="underline hover:text-white">Browse events</Link>
        <Link to="/programs/#career" className="underline hover:text-white">Career program</Link>
      </div>
      <Link to={articlePath(latestBlog.slug)} className="mt-8 max-w-xl text-white underline hover:text-custom-cyan">
        Latest article · {latestBlog.title}
      </Link>
      <button type="button" aria-pressed={playVideo} onClick={() => setPlayVideo(!playVideo)} className="mt-8 rounded border border-white/60 bg-black px-3 py-2 text-sm text-white">
        {playVideo ? 'Stop background animation' : 'Play background animation'}
      </button>
    </section>
  );
}
