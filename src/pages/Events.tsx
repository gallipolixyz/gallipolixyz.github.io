import { Events as EventsComponent } from '../components/Events';
import { PageTransition } from '../components/PageTransition';

export function Events() {
  return (
    <PageTransition>
      <main id="main-content" tabIndex={-1} className="pt-16">
        <EventsComponent />
      </main>
    </PageTransition>
  );
} 