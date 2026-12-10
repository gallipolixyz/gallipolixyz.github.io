import { motion, useReducedMotion } from 'framer-motion';
import { communityTagline } from '../data/community';
import { telegramUrl } from '../data/communityChannels';

export function Hero() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="hero" className="relative isolate flex h-screen w-full items-center justify-center overflow-hidden px-4 text-center">
      {reducedMotion ? (
        <img src="/assets/scene-poster.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      ) : (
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
      )}
      <div className="absolute inset-0 -z-10 bg-black/40" />
      <div className="glitch-container">
        <motion.h1
          className="bg-gradient-to-r from-custom-cyan via-white to-custom-cyan bg-clip-text text-5xl font-bold text-transparent sm:text-6xl md:text-8xl"
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          GALLIPOLI
        </motion.h1>
        <p className="mt-6 font-mono text-lg text-custom-cyan/90 md:text-2xl">
          {`< ${communityTagline} />`}
        </p>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="interactive-hover mt-12 inline-block rounded-lg border-2 border-custom-cyan/50 bg-custom-cyan/10 px-8 py-4 font-mono text-lg text-custom-cyan shadow-[0_0_15px_rgba(0,255,255,0.1)] transition-all hover:scale-105 hover:border-white hover:bg-custom-cyan/20 hover:text-white"
        >
          Join Gallipoli_
        </a>
      </div>
    </section>
  );
}
