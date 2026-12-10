import { blogs } from './blogs';
import { articlePath } from './routes';
import { contactEmail } from './career';
import { telegramUrl } from './communityChannels';

export const communityName = 'Gallipoli';
export const communityTagline = 'A hacker saved my life';

export const communityDescription = {
  en: 'Gallipoli is a volunteer cybersecurity community. We share research and articles in Turkish and English, meet online and figure out what deserves our attention.',
  tr: 'Gelibolu’da siber güvenliği beraber öğreniyoruz. Türkçe ve İngilizce araştırmalar ve makaleler yayımlıyor, online buluşmalarda neye odaklanacağımızı konuşuyoruz.',
};

export const communityPurpose = {
  tr: {
    heading: 'Gelibolu’yu neden kurduk?',
    mission: 'Yapay zekâyla birlikte gündem iyice hızlandı. Bir gelişmeyi daha anlamaya çalışırken yenisi çıkıyor. Gelibolu’yu, bu akışın içinde siber güvenlikte neyin değiştiğini ve neye zaman ayırmaya değer olduğunu beraber konuşmak için kurduk.',
    people: 'Aramızda yazılım geliştirenler, üniversitede ders verenler, bug bounty ile uğraşanlar ve sosyal medyada içerik üretenler var. Herkes kendi alanında takip ettiği şeyleri masaya getiriyor. Online buluşmalarda bunları konuşuyor, araştırmalarımızı ve makalelerimizi Türkçe ve İngilizce yayımlıyoruz.',
    visionHeading: 'Nereye varmak istiyoruz?',
    vision: 'Hepimiz aynı gündemi tek başımıza takip etmek zorunda kalmadan ilerleyebilelim istiyoruz. Önceliğimiz siber güvenlik. Buradan başlayıp yapay zekâ ve yazılımdaki değişimlerin işimizi, kariyerimizi ve bundan sonra ne öğreneceğimizi nasıl etkilediğini birlikte anlamaya çalışıyoruz.',
  },
  en: {
    heading: 'Why we started Gallipoli',
    mission: 'Since AI picked up pace, it’s been harder to keep up. By the time you’ve made sense of one change, another has landed. We started Gallipoli to talk through what’s changing in cybersecurity and figure out together what’s worth our time.',
    people: 'Some of us build software, teach at universities, work on bug bounties or make content for social media. We each bring what we’ve been following in our own field. We talk it through at online meetups and publish our research and articles in Turkish and English.',
    visionHeading: 'Where we want to go',
    vision: 'We want to make it easier for people to keep learning without having to follow every development on their own. Cybersecurity comes first. From there, we look at how changes in AI and software affect our work, our careers and what we choose to learn next.',
  },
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
    { title: 'Hangi eğitim ve kariyer desteği var?', text: 'Gelibolu, siber güvenliğe yeni başlayanlar ve deneyimli katılımcılar için öğrenme alanları sunar. Kariyer Eşleştirme Programı’na e-postayla başvurabilirsiniz.', label: 'Eğitim alanlarını ve kariyer desteğini inceleyin', path: '/programs/' },
    { title: 'Topluluğa nasıl katılabilirim?', text: `Telegram grubuna katılabilir veya katılım, etkinlik önerileri ve iş birliği için ${contactEmail} adresine yazabilirsiniz.`, label: 'Telegram grubuna katılın', path: telegramUrl },
  ],
};

const starterSlugs = ['blue-team-beginners-guide', 'modern-web-nasil-calisir', 'version-control-git-github'];

export function getStarterArticles(language: 'en' | 'tr') {
  return starterSlugs
    .flatMap((slug) => {
      const article = blogs.find((blog) => blog.slug === slug);
      return article ? [{
        title: article.title,
        path: articlePath(slug),
        language: article.language ?? 'tr',
        description: article.excerpt,
      }] : [];
    })
    .sort((a, b) => Number(b.language === language) - Number(a.language === language));
}
