import { cyberWatchPaths } from '../data/cyberWatch';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';
import { blogPaths } from '../data/blogCopy';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { telegramUrl } from '../data/communityChannels';
import { beginnerGuide } from '../data/beginnerGuide';
import { turkishGuide } from '../data/turkishGuide';
import { ChevronDown, Globe2, Menu, Search, Send, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const loadPalette = () => import('./CommandPalette');
const isApple = () => /Mac|iPhone|iPad|iPod/.test([(navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform, navigator.platform, navigator.userAgent].join(' '));
const CommandPalette = lazy(loadPalette);

const englishItems = [
  { path: '/', label: 'Home' },
  { path: beginnerGuide.path, label: 'Start here' },
  { path: '/programs/', label: 'Programs' },
  { path: '/events/', label: 'Events' },
  { path: blogPaths.en, label: 'Blog' },
  { path: cyberWatchPaths.en, label: 'Cyber Watch' },
  { path: '/community/', label: 'Community' },
  { path: '/contact/', label: 'Contact' },
];



const linkBase =
  'relative flex items-center whitespace-nowrap rounded-full px-2 py-2 font-mono text-[13px] transition-colors duration-200';

const linkState = (isActive: boolean) =>
  isActive
    ? 'bg-panel text-ink'
    : 'text-muted hover:bg-brand/[0.07] hover:text-ink';

export function Navigation({ language, onLanguageChange }: { language: SiteLanguage; onLanguageChange: (language: SiteLanguage) => void }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const [shortcut] = useState(() => (isApple() ? '⌘K' : 'Ctrl K'));
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  const tr = language === 'tr';
  const navItems = tr ? [
    { path: '/tr/', label: 'Ana sayfa' }, { path: turkishGuide.path, label: 'Başlangıç' },
    { path: sitePaths.programs.tr, label: 'Programlar' }, { path: sitePaths.events.tr, label: 'Etkinlikler' },
    { path: blogPaths.tr, label: 'Makaleler' }, { path: cyberWatchPaths.tr, label: 'Siber Olaylar' },
    { path: '/topluluk/', label: 'Topluluk' }, { path: sitePaths.contact.tr, label: 'İletişim' },
  ] : englishItems;

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteLoaded(true);
        setPaletteOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
      <div className="flex h-[54px] md:h-[60px] items-center justify-between gap-2 pl-3 pr-2 sm:pl-4 md:pl-[22px] md:pr-[10px]">
        <Link to={tr ? "/tr/" : "/"} aria-label={tr ? "GELİBOLU ana sayfası" : "Gallipoli home"} className="group flex shrink-0 items-center gap-1.5">
          <img src="/assets/gallipoli-mark-dark.png" alt="" width={28} height={28} className="h-[26px] md:h-7 w-auto" />
          <span className="hidden min-[360px]:inline text-[13px] md:text-sm font-bold tracking-[0.09em] text-ink transition-colors group-hover:text-brand">
            {tr ? 'GELİBOLU' : 'GALLIPOLI'}
          </span>
        </Link>

        <div className="hidden min-[1280px]:flex flex-1 items-center justify-center">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/' || item.path === '/tr/'}
              className={({ isActive }) => `${linkBase} ${linkState(isActive)}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2 min-[1280px]:gap-1.5">
          <button
            type="button"
            onClick={() => { setPaletteLoaded(true); setPaletteOpen(true); }}
            onPointerEnter={() => void loadPalette()}
            onFocus={() => void loadPalette()}
            aria-label={tr ? 'Sitede ara' : 'Search the site'}
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            className="hidden h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-control px-3 text-ink hover:border-ink hover:bg-panel sm:inline-flex"
          >
            <Search size={16} aria-hidden="true" />
            <kbd className="hidden font-sans text-xs text-muted [@media(pointer:fine)]:inline">{shortcut}</kbd>
          </button>
          <a
            href={telegramUrl}
            aria-label={tr ? 'Telegram’da bize katıl' : 'Join us on Telegram'}
            data-track="join_click" data-placement="navigation"
            target="_blank" rel="noopener noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-control text-ink hover:border-ink hover:bg-panel sm:w-auto sm:gap-2 sm:px-3"
          >
            <Send size={16} aria-hidden="true" />
            <span className="hidden text-xs font-semibold sm:inline">{tr ? 'Bize katıl' : 'Join Telegram'}</span>
          </a>
          <label className="relative inline-flex h-10 shrink-0 items-center rounded-full border border-control bg-panel text-ink focus-within:border-brand">
            <Globe2 size={16} aria-hidden="true" className="pointer-events-none absolute left-2.5 text-brand" />
            <select
              aria-label={tr ? 'Site dili' : 'Site language'}
              value={language}
              onChange={(event) => onLanguageChange(event.target.value === 'tr' ? 'tr' : 'en')}
              className="h-full cursor-pointer appearance-none rounded-full bg-transparent pl-8 pr-6 text-xs font-semibold sm:text-sm"
            >
              <option className="bg-panel text-ink" value="tr" lang="tr">Türkçe</option>
              <option className="bg-panel text-ink" value="en" lang="en">English</option>
            </select>
            <ChevronDown size={13} aria-hidden="true" className="pointer-events-none absolute right-2" />
          </label>
          <button
            ref={menuButton}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={isMenuOpen ? (tr ? 'Menüyü kapat' : 'Close menu') : (tr ? 'Menüyü aç' : 'Open menu')}
            aria-expanded={isMenuOpen}
            className="min-[1280px]:hidden flex h-[38px] w-[38px] items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-control hover:text-ink"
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
            className="min-[1280px]:hidden overflow-hidden"
          >
            <div className="mx-4 mb-3.5 max-h-[calc(100vh-110px)] overflow-y-auto border-t border-line pt-1">
              <button
                type="button"
                onClick={() => { setIsMenuOpen(false); setPaletteLoaded(true); setPaletteOpen(true); }}
                aria-haspopup="dialog"
                className="mt-1 flex w-full items-center gap-2.5 rounded-[14px] px-3.5 py-[11px] text-left text-sm tracking-[0.06em] text-muted transition-colors hover:text-ink sm:hidden"
              >
                <Search size={15} aria-hidden="true" /> {tr ? 'Sitede ara' : 'Search the site'}
              </button>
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
                    end={item.path === '/' || item.path === '/tr/'}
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
      {paletteLoaded && createPortal(
        <Suspense fallback={null}>
          <CommandPalette language={language} open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </Suspense>,
        document.body,
      )}
    </motion.nav>
  );
}
