export const learningTracks = [
  {
    icon: 'Bug',
    accent: 'orange',
    title: "Bug Bounty Basics",
    tr: { title: "Bug bounty’ye giriş", description: "Bir programın hangi sistemleri kapsadığını ve bulgularını nasıl bildirebileceğini öğren.", outcome: "İzinli kapsamı tanı ve bir güvenlik bulgusunu anlaşılır biçimde raporla.", topics: ["Program kapsamı", "Güvenlik değerlendirmesi", "Rapor yazma", "Sorumlu bildirim"] },
    description: "Learn how to read a bug bounty program’s scope and write a report someone else can act on.",
    section: 'application-security',
    outcome: "Recognize authorized program scope and understand what a clear responsible disclosure report contains.",
    topics: ["Recon techniques", "Vulnerability assessment", "Report writing", "Program interactions"]
  },
  {
    icon: 'Globe',
    accent: 'sky',
    title: "Web Application Security",
    tr: { title: "Web uygulama güvenliği", description: "Sık karşılaşılan web güvenliği sorunlarına ve bunları önlemek için kullanılan yöntemlere bak.", outcome: "Yaygın riskleri tanı ve hangi güvenli tasarım tercihinin hangi riski azalttığını anla.", topics: ["OWASP", "Yaygın riskler", "Savunma", "Güvenli kodlama"] },
    description: "Look at common web security risks and what you can do to address them in the applications you build.",
    section: 'application-security',
    outcome: "Identify common web security risks and connect them with secure design and coding practices.",
    topics: ["OWASP methodology", "Common vulnerabilities", "Defense strategies", "Secure coding"]
  },
  {
    icon: 'ShieldAlert',
    accent: 'violet',
    title: "Threat Intelligence",
    tr: { title: "Tehdit istihbaratı", description: "IoC’leri toplamak kadar ne anlama geldiklerini anlamak da önemli.", outcome: "Bir IoC’yi bağlamına oturt ve hangi bilginin doğrulanması gerektiğini yaz.", topics: ["Tehdit takibi", "IoC analizi", "Bağlam", "Bilgi paylaşımı"] },
    description: "Learn how to put a security indicator in context, check what it tells you and share what you find.",
    section: 'olay-inceleme',
    outcome: "Put an indicator of compromise in context and document what is known and what needs verification.",
    topics: ["Threat hunting", "IOC analysis", "APT tracking", "Intelligence sharing"]
  },
  {
    icon: 'Terminal',
    accent: 'emerald',
    title: "Security Tools & Automation",
    tr: { title: "Güvenlik araçları ve otomasyon", description: "Tekrar tekrar yaptığın bir güvenlik işini daha düzenli hâle getirmek için script ve veri becerilerini kullan.", outcome: "Tekrar çalıştırılabilen, adımları anlaşılır bir iş akışı kur.", topics: ["Script yazma", "Veri işleme", "Araç geliştirme", "Savunma otomasyonu"] },
    description: "Pick a security task you do often and see how a small script can make it more repeatable.",
    section: 'data-skills',
    outcome: "Use scripting and data skills to make a repeatable, documented security workflow.",
    topics: ["Script development", "Tool creation", "Workflow automation", "Defensive automation"]
  },
  {
    icon: 'Target',
    accent: 'red',
    title: "CTF & Practical Labs",
    tr: { title: "CTF ve uygulamalı laboratuvarlar", description: "İzinli bir eğitim ortamında bir problemi çözmeyi dene. Takıldığın yeri de öğrendiklerin kadar ciddiye al.", outcome: "İzinli bir laboratuvar seç, bir öğrenme hedefi belirle ve ne öğrendiğini not et.", topics: ["Alıştırmalar", "Takım çalışması", "Pratik senaryolar", "Öğrenme notları"] },
    description: "Build practical skills in capture-the-flag challenges and authorized training labs. Build confidence and skills in a safe, supportive environment.",
    section: 'soc-laboratuvari',
    outcome: "Choose an authorized practice lab, follow a learning objective and record what you learned.",
    topics: ["Practice challenges", "Team competitions", "Real-world scenarios", "Skill building"]
  }, {
    icon: 'Code',
    accent: 'amber',
    title: "Open Source Contribution",
    tr: { title: "Açık kaynağa katkı", description: "Kullandığın bir projede iyileştirmek istediğin küçük bir şeyden başlayabilirsin.", outcome: "Sürüm kontrolü ve sorun takibiyle incelenebilir bir katkı hazırla.", topics: ["Git", "Açık kaynak", "Sorun takibi", "Ortak çalışma"] },
    description: "Start with something small you’d like to improve in a project you use.",
    section: 'data-skills',
    outcome: "Use version control and issue tracking to prepare a small contribution for review.",
    topics: ["Version control", "Open source tools", "Issue tracking", "Community collaboration"]
  },
  {
    icon: 'Brain',
    accent: 'fuchsia',
    title: "AI Security",
    tr: { title: "Yapay zekâ güvenliği", description: "Yapay zekâ uygulamalarında hangi risklerin ortaya çıktığını ve bunlara karşı neler yapılabileceğini konuşalım.", outcome: "Yaygın bir riski açıkla ve bir koruma önlemini değerlendir.", topics: ["Model güvenliği", "Riskler", "Tehdit tespiti", "Koruma önlemleri"] },
    description: "Explore the intersection of artificial intelligence and cybersecurity. Understand how AI can be used for both offense and defense, and how to secure AI systems.",
    section: 'cloud-and-ai',
    outcome: "Describe common AI application risks and evaluate a basic safeguard.",
    topics: ["Adversarial ML", "Model hardening", "Threat detection", "AI-driven security tools"]
  },
  {
    icon: 'ShieldCheckIcon',
    accent: 'blue',
    title: "Security Operations Center (SOC)",
    tr: { title: "Güvenlik operasyonları (SOC)", description: "Bir uyarı geldiğinde güvenlik ekibinin neye baktığını ve ilk adımı nasıl seçtiğini öğren.", outcome: "Logları oku, bir uyarıyı önceliklendir ve ilk müdahale adımlarını not et.", topics: ["SIEM", "Log analizi", "Olay müdahalesi", "Uyarı değerlendirme"] },
    description: "Find out what a security operations team looks at when an alert comes in and how they decide what to do next.",
    section: 'soc-laboratuvari',
    outcome: "Read security logs, prioritize an alert and document an initial response.",
    topics: ["SIEM usage", "Log analysis", "Incident response", "Alert triage"]
  }
] as const;

/** Anchor of a track's card on the programs page, from its English title. */
export function trackId(track: { title: string }) {
  return track.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
