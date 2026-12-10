import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

type EngagementEvent = 'join_click' | 'guide_start' | 'content_next' | 'contribution_start' | 'application_success';

declare global {
  interface Window {
    gtag?: (command: 'event', name: 'page_view' | EngagementEvent, fields: Record<string, string>) => void;
  }
}

export function recordEngagement(name: EngagementEvent, placement: string) {
  const page = window.location.pathname;
  const pageType = page.startsWith('/blog/') && page !== '/blog/' ? 'article'
    : page.startsWith('/events/') && page !== '/events/' ? 'event' : page;
  window.gtag?.('event', name, {
    page_type: pageType,
    page_location: new URL(page, window.location.origin).href,
    placement,
    language: document.documentElement.lang,
  });
}

export function useGoogleAnalytics() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.gtag?.('event', 'page_view', {
      page_location: new URL(pathname, window.location.origin).href,
      page_title: document.title,
    });
  }, [pathname]);

  useEffect(() => {
    let guideStarted = false;
    function track(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>('a[data-track]') : null;
      const name = link?.dataset.track;
      if (name === 'guide_start' && guideStarted) return;
      if (name === 'guide_start') guideStarted = true;
      if (name === 'join_click' || name === 'guide_start' || name === 'contribution_start' || name === 'content_next') {
        recordEngagement(name, link?.dataset.placement ?? 'content');
      }
    }
    document.addEventListener('click', track);
    return () => document.removeEventListener('click', track);
  }, [pathname]);
}
