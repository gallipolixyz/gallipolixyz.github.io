import { applicationEndpoint } from '../data/applicationConfig';
import type { SiteLanguage } from '../data/siteLanguage';
import { Programs as ProgramsComponent } from '../components/Programs';
import { Career as CareerComponent } from '../components/Career';
import { PageTransition } from '../components/PageTransition';

export function Programs({ language = 'en' }: { language?: SiteLanguage }) {
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1} className="pt-16">
        <ProgramsComponent language={language} />
        <section id="career" className="scroll-mt-24">
          <CareerComponent language={language} endpoint={applicationEndpoint} />
        </section>
      </main>
    </PageTransition>
  );
}
