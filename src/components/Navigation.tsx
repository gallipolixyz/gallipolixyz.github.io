import { blogPaths } from '../data/blogCopy';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { getPageMeta } from '../data/pages';
import { telegramUrl } from '../data/communityChannels';
import { beginnerGuide } from '../data/beginnerGuide';
import { turkishGuide } from '../data/turkishGuide';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const englishItems = [
  { path: '/', label: 'Home' },
  { path: beginnerGuide.path, label: 'Start here' },
  { path: '/programs/', label: 'Programs' },
  { path: '/events/', label: 'Events' },
  { path: blogPaths.en, label: 'Blog' },
  { path: '/community/', label: 'Community' },
  { path: '/contact/', label: 'Contact' },
];



const linkBase =
  'relative flex items-center whitespace-nowrap rounded-full px-[13px] py-2 font-mono text-[13px] tracking-[0.04em] transition-colors duration-200';

const linkState = (isActive: boolean) =>
  isActive
    ? 'bg-panel text-ink'
    : 'text-muted hover:bg-brand/[0.07] hover:text-ink';

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  const tr = getPageMeta(location.pathname).language === 'tr';
  const onBlog = location.pathname === blogPaths.en || location.pathname === blogPaths.tr;
  const languagePath = location.pathname === blogPaths.en ? blogPaths.tr
    : location.pathname === blogPaths.tr ? blogPaths.en
    : location.pathname === beginnerGuide.path ? turkishGuide.path
    : location.pathname === turkishGuide.path ? beginnerGuide.path
    : location.pathname === '/community/' ? '/topluluk/'
    : location.pathname === '/topluluk/' ? '/community/' : tr ? '/' : '/tr/';
  const languageTarget = { pathname: languagePath, search: onBlog ? location.search : undefined };
  const navItems = tr ? [
    { path: '/tr/', label: 'Ana sayfa' }, { path: turkishGuide.path, label: 'Başlangıç' },
    { path: blogPaths.tr, label: 'Makaleler' }, { path: '/events/', label: 'Etkinlikler' },
    { path: '/programs/', label: 'Programlar' }, { path: '/topluluk/', label: 'Topluluk' },
  ] : englishItems;

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navTone = isMenuOpen
    ? 'top-3 md:top-[18px] border-line bg-canvas/95 shadow-[0_14px_44px_-12px_rgba(0,0,0,0.9)]'
    : scrolled
      ? 'top-3 border-line bg-canvas/[0.92] shadow-[0_14px_44px_-12px_rgba(0,0,0,0.9)]'
      : 'top-3 md:top-[18px] border-line bg-canvas/90 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)]';

  return (
    <motion.nav
      aria-label={tr ? 'Ana menü' : 'Main navigation'}
      lang={tr ? 'tr' : 'en'}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isMenuOpen) {
          setIsMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
      initial={false}
      animate={{ opacity: 1, x: '-50%', y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={[
        'fixed left-1/2 z-50 font-mono',
        'w-[calc(100vw-24px)] md:w-[min(1240px,calc(100vw-48px))]',
        'border backdrop-blur-xl backdrop-saturate-150',
        'transition-[top,background-color,border-color,box-shadow] duration-300',
        isMenuOpen ? 'rounded-[28px]' : 'rounded-[28px] md:rounded-full',
        navTone,
      ].join(' ')}
    >
      <div className="flex h-[54px] md:h-[60px] items-center justify-between gap-2 pl-4 pr-2 md:pl-[22px] md:pr-[10px]">
        <Link to={tr ? "/tr/" : "/"} className="group flex shrink-0 items-center gap-1.5">
          <img src="/assets/gallipoli-mark-dark.png" alt="" width={28} height={28} className="h-[26px] md:h-7 w-auto" />
          <span className="text-[13px] md:text-sm font-bold tracking-[0.09em] text-ink transition-colors group-hover:text-brand">
            {tr ? 'GELİBOLU' : 'GALLIPOLI'}
          </span>
        </Link>

        <div className="hidden lg:flex flex-1 items-center justify-center gap-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `${linkBase} ${linkState(isActive)}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={telegramUrl}
            data-track="join_click" data-placement="navigation"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 md:h-[38px] items-center rounded-full border border-control px-2.5 md:px-[16px] text-xs md:text-[13px] font-semibold tracking-[0.08em] text-ink transition-colors hover:border-ink hover:bg-panel"
          >
            {tr ? 'Telegram’a gel' : 'Join Telegram'}
          </a>
          <Link className="hidden px-1 text-xs text-muted sm:inline" to={languageTarget} lang={tr ? 'en' : 'tr'} hrefLang={tr ? 'en' : 'tr'} aria-label={tr ? 'English' : 'Türkçe'}>{tr ? 'EN' : 'TR'}</Link>
          <button
            ref={menuButton}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={isMenuOpen ? (tr ? 'Menüyü kapat' : 'Close menu') : (tr ? 'Menüyü aç' : 'Open menu')}
            aria-expanded={isMenuOpen}
            className="lg:hidden flex h-[38px] w-[38px] items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-control hover:text-ink"
          >
            <motion.div animate={{ rotate: isMenuOpen ? 90 : 0 }} transition={{ duration: 0.2 }}>
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.div>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isMenuOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="lg:hidden overflow-hidden"
          >
            <div className="mx-4 mb-3.5 max-h-[calc(100vh-110px)] overflow-y-auto border-t border-line pt-1">
              <Link className="block rounded-lg px-4 py-3 text-sm text-brand sm:hidden" to={languageTarget} lang={tr ? 'en' : 'tr'}>{tr ? 'English' : 'Türkçe'}</Link>
              {navItems.map((item, i) => (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.2 }}
                  className="mt-1"
                >
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `block rounded-[14px] px-3.5 py-[11px] text-sm tracking-[0.06em] transition-colors ${
                        isActive ? 'bg-panel text-ink' : 'text-muted hover:text-ink'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
