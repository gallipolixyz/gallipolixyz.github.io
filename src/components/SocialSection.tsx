import { Twitter, Github, Linkedin, Youtube, Instagram, Send, Video } from 'lucide-react';

export function SocialSection() {
  const socialLinks = [
    { icon: Twitter, href: 'https://x.com/Gallipolixyz', label: 'Follow us on X' },
    { icon: Linkedin, href: 'https://www.linkedin.com/company/gallipolixyz', label: 'Connect on LinkedIn' },
    { icon: Youtube, href: 'https://www.youtube.com/@gallipolixyz', label: 'Watch on YouTube' },
    { icon: Github, href: 'https://github.com/gallipolixyz', label: 'Fork on GitHub' },
    { icon: Instagram, href: 'https://www.instagram.com/gallipolixyz', label: 'Follow on Instagram' },
    { icon: Send, href: 'https://t.me/gallipolixyz', label: 'Join on Telegram' },
    { icon: Video, href: 'https://kick.com/gallipolixyz', label: 'Past broadcasts on Kick' },
  ];

  return (
    <section id="social" className="scroll-mt-24 bg-black flex flex-col items-center justify-center text-center py-24 md:py-32">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold mb-8 text-custom-cyan">Connect_</h2>
        <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto text-custom-cyan/90 font-mono">
          Join our community across platforms
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {socialLinks.map((social, index) => (
            <a
              key={index}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-6 border border-custom-cyan/30 rounded-lg backdrop-blur-sm bg-custom-cyan/5 hover:bg-custom-cyan/10 hover:border-custom-cyan/50 transition-all duration-300 group"
              aria-label={social.label}
            >
              <social.icon className="w-8 h-8 mb-3 text-custom-cyan group-hover:text-white transition-colors" />
              <span className="font-mono text-sm text-custom-cyan group-hover:text-white transition-colors">
                {social.label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}