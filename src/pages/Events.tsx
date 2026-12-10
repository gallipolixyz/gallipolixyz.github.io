import type { SiteLanguage } from '../data/siteLanguage';
import { Events as EventsComponent } from '../components/Events';
import { PageTransition } from '../components/PageTransition';

export function Events({ language = 'en' }: { language?: SiteLanguage }) {
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1} className="pt-16">
        <EventsComponent language={language} />
      </main>
    </PageTransition>
  );
} 