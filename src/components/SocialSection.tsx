import { Twitter, Github, Linkedin, Youtube, Instagram } from 'lucide-react';
import { accentStyle, type Accent } from '../utils/accent';

export function SocialSection() {
  // Each platform in its own brand color, so the logos read at a glance.
  const socialLinks: { icon: typeof Twitter; href: string; label: string; accent: Accent }[] = [
    { icon: Twitter, href: 'https://twitter.com/gallipolixyz', label: 'Follow us on X', accent: 'white' },
    { icon: Linkedin, href: 'https://linkedin.com/company/gallipolixyz', label: 'Connect on LinkedIn', accent: 'sky' },
    { icon: Youtube, href: 'https://youtube.com/@gallipolixyz', label: 'Watch on YouTube', accent: 'red' },
    { icon: Github, href: 'https://github.com/gallipolixyz', label: 'Fork on GitHub', accent: 'white' },
    { icon: Instagram, href: 'https://instagram.com/gallipolixyz', label: 'Follow on Instagram', accent: 'fuchsia' },
  ];

  return (
    <section id="social" className="scroll-mt-24 bg-black flex flex-col items-center justify-center text-center py-24 md:py-32">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold mb-8 text-custom-cyan">Connect_</h2>
        <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto text-zinc-300 font-mono">
          Join our community across platforms
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 max-w-4xl mx-auto">
          {socialLinks.map((social, index) => (
            <a
              key={index}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-6 border border-accent/25 rounded-lg backdrop-blur-sm bg-accent/5 hover:bg-accent/10 hover:border-accent/60 hover:shadow-[0_0_20px_rgb(var(--accent)/0.15)] transition-all duration-300 group"
              aria-label={social.label}
              style={accentStyle(social.accent)}
            >
              <social.icon className="w-8 h-8 mb-3 text-accent transition-transform group-hover:scale-110" />
              <span className="font-mono text-sm text-zinc-300 group-hover:text-white transition-colors">
                {social.label.split(' ').pop()}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}