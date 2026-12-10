import React from 'react';

const milestones = [
  {
    date: '2024-06',
    tr: ['Haziran 2024', 'İlk buluşma', 'Bug bounty programlarıyla ilgilenen küçük, kapalı bir grupla başladık.'],
    en: ['June 2024', 'The first group', 'We started as a small private group interested in bug bounty programs.'],
  },
  {
    date: '2024-07',
    tr: ['Temmuz 2024', 'Herkese açıldık', 'Grubu herkese açtık. Telegram, Instagram ve YouTube kanallarımızı kurduk.'],
    en: ['July 2024', 'We opened the doors', 'We opened the community to everyone and set up our Telegram, Instagram and YouTube channels.'],
  },
  {
    date: '2024-09',
    tr: ['Eylül 2024', 'Yayınlara başladık', 'YouTube’da canlı yayınlara ve siber güvenlik alanında çalışan insanlarla söyleşilere başladık.'],
    en: ['September 2024', 'Our first broadcasts', 'We started hosting live YouTube sessions and interviewing people who work in cybersecurity.'],
  },
  {
    date: '2025-05',
    tr: ['Mayıs 2025', 'Daha çok kişiyle tanıştık', 'YouTube’da 2.800 aboneyi, Telegram’da 900 üyeyi ve LinkedIn’de 2.000 takipçiyi geçtik.'],
    en: ['May 2025', 'More people found us', 'We passed 2,800 YouTube subscribers, 900 Telegram members and 2,000 LinkedIn followers.'],
  },
  {
    date: '2026-01',
    tr: ['Ocak 2026', 'Kariyer programını başlattık', 'Siber güvenlikte iş arayanlarla o alanda ekip kuran şirketleri tanıştırmaya başladık.'],
    en: ['January 2026', 'We started the career program', 'We started introducing people looking for cybersecurity work to companies building teams in the field.'],
  },
];

export function StoryTimeline({ language = 'en' }: { language?: 'en' | 'tr' }): React.ReactElement {
  return (
    <ol className="space-y-4 border-l border-line pl-4">
      {milestones.map(({ date, [language]: [label, title, description] }) => (
        <li key={date}>
          <time dateTime={date} className="text-sm text-brand">{label}</time>
          <h3 className="font-semibold">{title}</h3>
          <p className="max-w-prose text-muted">{description}</p>
        </li>
      ))}
    </ol>
  );
}
