import React from 'react';
import { StoryTimeline } from './StoryTimeline';

export function TimelineSection({ language = 'en' }: { language?: 'en' | 'tr' }): React.ReactElement {
  return (
    <section id="timeline" className="scroll-mt-24">
      <h2 className="mb-5 text-2xl font-semibold">{language === 'tr' ? 'Buraya nasıl geldik?' : 'How we got here'}</h2>
      <StoryTimeline language={language} />
    </section>
  );
}
