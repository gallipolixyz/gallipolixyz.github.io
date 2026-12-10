import { contactEmail } from './career';
import { communityChannels } from './communityChannels';

export const telegramUrl = communityChannels.find(({ name }) => name === 'Telegram')!.url;

export const communityName = 'Gallipoli';
export const communityTagline = 'A hacker saved my life';

export const communityDescription = {
  en: 'Gallipoli (gallipoli.xyz) is a volunteer cybersecurity community that publishes Turkish and English articles, hosts online events, and offers learning tracks and career support.',
  tr: 'Gallipoli (gallipoli.xyz), Türkçe ve İngilizce yazılar yayımlayan, çevrim içi etkinlikler düzenleyen, eğitim alanları ve kariyer desteği sunan gönüllü bir siber güvenlik topluluğudur.',
};

export const communityGuide = {
  en: [
    { title: 'What can I read?', text: 'The blog has Turkish and English articles on web security, security operations, digital forensics and other cybersecurity topics.', label: 'Browse the blog', path: '/blog/' },
    { title: 'Where are the webinars and recordings?', text: 'The event archive lists dates, presenters, topics and YouTube recordings when available.', label: 'Browse events and recordings', path: '/events/' },
    { title: 'What learning and career support is available?', text: 'Gallipoli lists learning tracks for beginners and experienced practitioners. You can apply to the Career Matching Program by email.', label: 'Explore learning tracks and career support', path: '/programs/' },
    { title: 'How do I join or get in touch?', text: `Join the community on Telegram or write to ${contactEmail} about participation, event proposals or collaboration.`, label: 'Join on Telegram', path: telegramUrl },
  ],
  tr: [
    { title: 'Hangi konularda yazılar okuyabilirim?', text: 'Blogda web güvenliği, güvenlik operasyonları, adli bilişim ve diğer siber güvenlik konularında Türkçe ve İngilizce yazılar bulunur.', label: 'Blogu inceleyin', path: '/blog/' },
    { title: 'Webinarları ve kayıtları nerede bulabilirim?', text: 'Etkinlik arşivinde tarihleri, konuşmacıları, konuları ve yayımlanmış YouTube kayıtlarını bulabilirsiniz.', label: 'Etkinlikleri ve kayıtları inceleyin', path: '/events/' },
    { title: 'Hangi eğitim ve kariyer desteği var?', text: 'Gallipoli, siber güvenliğe yeni başlayanlar ve deneyimli katılımcılar için öğrenme alanları sunar. Kariyer Eşleştirme Programı’na e-postayla başvurabilirsiniz.', label: 'Eğitim alanlarını ve kariyer desteğini inceleyin', path: '/programs/' },
    { title: 'Topluluğa nasıl katılabilirim?', text: `Telegram grubuna katılabilir veya katılım, etkinlik önerileri ve iş birliği için ${contactEmail} adresine yazabilirsiniz.`, label: 'Telegram grubuna katılın', path: telegramUrl },
  ],
};
