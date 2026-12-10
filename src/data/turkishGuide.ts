import { blogs } from './blogs';
import { articlePath } from './routes';

export const turkishGuide = {
  path: '/siber-guvenlige-baslangic/',
  title: 'Siber Güvenliğe Başlangıç Rehberi',
  description: 'Siber güvenliğe nereden başlayacağını düşünüyorsan, beraber bir site açıldığında arkada neler olduğuna bakalım. Sonra bir oltalama örneğini inceleyip güvenlik ekiplerinin uyarıları nasıl takip ettiğini görelim.',
};

const readingPlan = [
  {
    id: 'ag-ve-web',
    title: 'Bir site açtığında arkada ne oluyor?',
    introduction: 'Adres çubuğuna bir site yazınca tarayıcı o siteyi nasıl buluyor? Önce DNS’in ne yaptığına, sonra tarayıcıyla sunucunun nasıl konuştuğuna bakalım. Bu akışı bilirsen bir güvenlik uyarısının nereden geldiğini anlamak da kolaylaşır.',
    exercise: 'Bir URL’nin tarayıcıdan sunucuya gidişini kâğıt üzerinde çizin. DNS’in ve HTTPS’nin görevini ayrı ayrı birer cümleyle yazın. Ardından ağ güvenlik duvarını şemada uygun gördüğünüz yere yerleştirin.',
    slugs: ['modern-web-nasil-calisir', 'network-devices'],
  },
  {
    id: 'olay-inceleme',
    title: 'Savunma ve olay inceleme',
    introduction: 'Mavi takımın hangi verileri izlediğini ve bir uyarıyı hangi kanıtlarla değerlendirdiğini görün. Oltalama yazısındaki örnek, bu düşünme biçimini tek bir olay üzerinden gösteriyor.',
    exercise: 'Yazıdaki örnekten üç gözlem çıkarın. Her biri için “Ne gördüm?”, “Ne anlama gelebilir?” ve “Hangi ek bilgiye ihtiyacım var?” sorularını yanıtlayın. Şüpheli ekleri ve bağlantıları açmadan makaledeki görsellerle çalışabilirsiniz.',
    slugs: ['blue-team-beginners-guide', 'phishing-email-analysis'],
  },
  {
    id: 'soc-laboratuvari',
    title: 'Güvenlik operasyonları laboratuvarı',
    introduction: 'SOC, güvenlik uyarılarını izleyen ve olaylara müdahaleyi koordine eden ekiptir. Gelibolu’nun altı bölümlük serisi ağ, Windows ve Wazuh bileşenlerini aynı eğitim ortamında bir araya getiriyor.',
    exercise: 'Birinci bölümü okuyup laboratuvar bileşenlerinin görevlerini bir tabloya yazın. Kurulum yapıyorsanız kendi izole ortamınızı kullanın. Son bölümün sonunda, test cihazından gelen bir olayın Wazuh arayüzünde göründüğünü doğrulayın.',
    slugs: ['soc-lab-1-pfsense', 'soc-lab-2-windows11', 'soc-lab-3-winserver', 'soc-lab-4-ad', 'soc-lab-5-ubuntu-wazuh', 'soc-lab-6-wazuh'],
  },
];

export const turkishGuideSections = readingPlan.map(({ slugs, ...section }) => ({
  ...section,
  resources: slugs.map((slug) => {
    const article = blogs.find((entry) => entry.slug === slug);
    if (!article) throw new Error(`Missing beginner guide article: ${slug}`);
    return { title: article.title, author: article.author, path: articlePath(slug) };
  }),
}));


export function turkishSectionForArticle(slug: string | undefined) {
  return slug && readingPlan.find((section) => section.slugs.includes(slug))?.id;
}
