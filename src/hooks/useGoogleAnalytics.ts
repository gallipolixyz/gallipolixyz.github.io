import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

declare global {
  interface Window {
    gtag?: (command: 'event', name: 'page_view', fields: { page_location: string; page_title: string }) => void;
  }
}

export const useGoogleAnalytics = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.gtag?.('event', 'page_view', {
      page_location: new URL(pathname + search, window.location.origin).href,
      page_title: document.title,
    });
  }, [pathname, search]);
};
