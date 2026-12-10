import React, { useState, useCallback, Suspense, useEffect } from 'react';
import { Terminal, Code2, Cpu, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

function LoadingText() {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="font-mono text-ink">
      <span className="text-brand">&gt;</span> Initializing secure connection{dots}
    </div>
  );
}

function SplineScene({ onLoad }: { onLoad: () => void; }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(() => {
      onLoad();
    }, 1000);
    return () => clearTimeout(timer);
  }, [onLoad]);

  if (reduceMotion) {
    return <img src="/assets/scene-poster.webp" alt="" className="absolute inset-0 w-full h-full object-cover" onLoad={onLoad} />;
  }

  return (
    <video
      aria-hidden="true"
      src="/assets/scene.mp4"
      poster="/assets/scene-poster.webp"
      autoPlay
      loop
      muted
      playsInline
      className="absolute inset-0 w-full h-full object-cover"
      onLoadedData={onLoad}
    />
  );
}

export function Hero() {
  const [splineError, setSplineError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showTerminalText, setShowTerminalText] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        setShowTerminalText(true);
      }
    }, 3000);
    return () => clearTimeout(timeout);
  }, [isLoading]);

  const handleSplineLoad = useCallback(() => {
    setIsLoading(false);
    setSplineError(false);
    setTimeout(() => setShowTerminalText(true), 500);
  }, []);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setSplineError(false);
    setShowTerminalText(false);
  }, []);

  const createRipple = (event: React.MouseEvent<HTMLElement>) => {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.className = 'ripple';

    button.appendChild(ripple);

    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });
  };

  return (
    <section id="hero" className="relative h-[calc(100svh-4rem)] min-h-[420px] w-full overflow-hidden">
      <div className="absolute inset-0 w-full h-full">
        <AnimatePresence mode="wait">
          <Suspense fallback={
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full bg-canvas flex flex-col items-center justify-center gap-8"
            >
              <motion.div
                className="grid grid-cols-3 gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {[Terminal, Code2, Cpu, ArrowDown].map((Icon, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: index * 0.1
                    }}
                    className="w-16 h-16 bg-brand/10 rounded-lg flex items-center justify-center"
                  >
                    <Icon className="w-8 h-8 text-brand animate-pulse" />
                  </motion.div>
                ))}
              </motion.div>
              <LoadingText />
            </motion.div>
          }>
            {!splineError ? (
              <motion.div
                key="spline-scene"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <SplineScene
                  onLoad={handleSplineLoad}
                />
              </motion.div>
            ) : (
              <motion.div
                key="error-fallback"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full bg-black/50 flex flex-col items-center justify-center gap-4"
              >
                <p className="text-red-400 font-mono">Failed to load 3D scene</p>
                <button
                  onClick={handleRetry}
                  className="click-ripple interactive-hover px-4 py-2 bg-brand/10 border border-line rounded font-mono text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all"
                >
                  Retry Loading Scene_
                </button>
              </motion.div>
            )}
          </Suspense>
        </AnimatePresence>
      </div>

      <motion.div
        className="relative z-10 h-full flex items-center justify-center bg-black/[0.65] px-4 pb-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="glitch-container text-center">
          <motion.h1
            className="text-5xl sm:text-6xl md:text-8xl font-bold text-ink"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            GALLIPOLI
          </motion.h1>
          <div className="mt-6 text-base sm:text-xl md:text-2xl text-ink font-mono max-w-2xl mx-auto">
            {isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-8 flex items-center justify-center"
              >
                <LoadingText />
              </motion.div>
            ) : (
              <motion.p
                className={`terminal-text ${showTerminalText ? 'animate-terminal' : 'opacity-0'}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: showTerminalText ? 1 : 0 }}
                transition={{ delay: 0.5 }}
              >
                {"<"} A hacker saved my life {"/>"}
              </motion.p>
            )}
          </div>
          <motion.a
            href="https://t.me/gallipolixyz"
            target="_blank"
            rel="noopener noreferrer"
            onClick={createRipple}
            className={`brand-action click-ripple mt-12 inline-block px-8 py-4 rounded-lg font-mono text-lg ${showTerminalText ? 'animate-fade-in' : 'opacity-0'
              }`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: showTerminalText ? 1 : 0 }}
            transition={{ delay: 0.7 }}
          >
            Join Gallipoli_
          </motion.a>
        </div>
        <a href="#latest" className="hero-latest-link">
          Latest from Gallipoli
          <ArrowDown aria-hidden="true" size={16} />
        </a>
      </motion.div>
    </section>
  );
}
