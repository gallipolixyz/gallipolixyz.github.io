import { blogs } from './blogs';
import { articlePath } from './routes';
import { contactEmail } from './career';
import { telegramUrl } from './communityChannels';

export const aboutPaths = { en: '/about/', tr: '/tr/about/' } as const;

export const communityName = 'Gallipoli';
export const communityTagline = 'A hacker saved my life';

export const communityDescription = {
  en: 'Gallipoli is a volunteer cybersecurity community. We share research and articles in Turkish and English, meet online and figure out what deserves our attention.',
  tr: 'Gelibolu’da siber güvenliği beraber öğreniyoruz. Türkçe ve İngilizce araştırmalar ve makaleler yayımlıyor, online etkinliklerimizde neye odaklanacağımızı konuşuyoruz.',
};

export const communityPurpose = {
  tr: {
    heading: 'Bir araya gelince ne konuşuyoruz?',
    mission: 'Her gün siber güvenlik dünyasında yeni gelişmeler oluyor. Yapay zekâyla birlikte bu tempo iyice arttı. Hepsine yetişmek zorunda değilsin. Gelibolu’da herkes kendi alanında takip ettiklerini getiriyor. Neye vakit ayırmaya değer, neyi şimdilik pas geçsek olur, beraber konuşuyoruz. Bazen en iyi karar, o sekmeyi kapatmak :)',
    people: 'Aramızda profesyonel yazılımcılar da var, yazılım geliştirmeye meraklı öğrenciler de. Üniversitede ders veren hocalar, bug bounty ile uğraşan araştırmacılar, işi ya da merakı sosyal medya olanlar da bizimle. Bazılarımız bu konulara sıfırdan başlıyor. Online etkinliklerimizde bazen bir araştırmayı, bazen de birimizin kafasına takılan soruyu birlikte konuşuyoruz. Öğrendiklerimizi Türkçe ve İngilizce araştırmalar ve makalelerle paylaşıyoruz.',
    visionHeading: 'Nasıl bir topluluk olmak istiyoruz?',
    vision: 'Aklına bir soru takıldığında sorabileceğin, bir şey öğrendiğinde dönüp anlatabileceğin bir yer olmak istiyoruz. Önceliğimiz siber güvenlik. Yapay zekâ ve yazılımdaki değişiklikleri de işimizi ve sırada ne öğreneceğimizi nasıl etkilediklerine bakarak konuşuyoruz.',
  },
  en: {
    heading: 'What do we talk about when we get together?',
    mission: 'There’s something new in cybersecurity every day, and AI has only made things move faster. You don’t have to keep up with it all. At Gallipoli, we bring what we’ve been following and talk about what’s worth our time and what can wait. Sometimes the best thing you can do is close the tab :)',
    people: 'Some of us write software for a living, and some are students just getting into it. We have university teachers, bug bounty researchers and people who work in or are curious about social media. Some of us are starting from scratch. At our online meetups, everyone brings what they know or what they’re curious about. We share what we learn in Turkish and English research and articles.',
    visionHeading: 'The kind of community we want to be',
    vision: 'We want Gallipoli to be somewhere you can bring a question, then come back and share what you learned. Cybersecurity comes first. We also talk about what changes in AI and software mean for our work and what we choose to learn next.',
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
