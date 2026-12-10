import { createContext, useContext, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMeta } from '../data/pages';
import type { SiteLanguage } from '../data/siteLanguage';

const preferenceKey = 'gallipoli-language';

export const SiteLanguageContext = createContext<SiteLanguage>('en');

export function useSiteLanguage() {
  return useContext(SiteLanguageContext);
}

export function useLanguagePreference() {
  const { pathname } = useLocation();
  const [language, setLanguage] = useState<SiteLanguage>(() => {
    try {
      const preference = window.localStorage.getItem(preferenceKey);
      if (preference === 'tr' || preference === 'en') return preference;
    } catch {
      // The current tab still keeps the choice if browser storage is unavailable.
    }
    return getPageMeta(pathname).language;
  });

  function selectLanguage(next: SiteLanguage) {
    setLanguage(next);
    try {
      window.localStorage.setItem(preferenceKey, next);
    } catch {
      // Browsers can disable storage without preventing navigation.
    }
  }

  return { language, selectLanguage };
}
