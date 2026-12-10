import React from 'react';
import type { SiteLanguage } from '../data/siteLanguage';
import { communityChannels } from '../data/communityChannels';
import { Twitter, Github, Linkedin, Youtube, Instagram, Send, Video } from 'lucide-react';
import { accentStyle, type Accent } from '../utils/accent';

export function SocialSection({ language = 'en' }: { language?: SiteLanguage }): React.ReactElement {
  const tr = language === 'tr';

  const socialLinks: { icon: typeof Twitter; name: (typeof communityChannels)[number]['name']; label: string; accent: Accent }[] = [
    { icon: Twitter, name: 'X', label: 'Follow us on X', accent: 'white' },
    { icon: Linkedin, name: 'LinkedIn', label: 'Connect on LinkedIn', accent: 'sky' },
    { icon: Youtube, name: 'YouTube', label: 'Watch on YouTube', accent: 'red' },
    { icon: Github, name: 'GitHub', label: 'Fork on GitHub', accent: 'white' },
    { icon: Instagram, name: 'Instagram', label: 'Follow on Instagram', accent: 'fuchsia' },
    { icon: Send, name: 'Telegram', label: 'Join the Telegram group', accent: 'cyan' },
    { icon: Video, name: 'Kick', label: 'Watch live on Kick', accent: 'emerald' },
  ];

  return (
    <section id="social" className="scroll-mt-24 bg-canvas flex flex-col items-center justify-center text-center py-24 md:py-32">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold mb-8 text-ink">{tr ? "Bizi başka nerede bulabilirsin?" : "Find us elsewhere"}</h2>
        <p className="text-xl md:text-2xl mb-12 max-w-2xl mx-auto text-zinc-300 font-mono">
          {tr ? "Telegram’da sohbet edebilir, YouTube’da bir kayıt izleyebilir ya da GitHub’da ne yaptığımıza bakabilirsin." : "Come talk on Telegram, watch a recording on YouTube or see what we’re building on GitHub."}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 max-w-4xl mx-auto">
          {socialLinks.map((social, index) => (
            <a
              key={index}
              href={communityChannels.find(({ name }) => name === social.name)?.url}
              data-track={social.name === 'Telegram' ? 'join_click' : undefined}
              data-placement={social.name === 'Telegram' ? 'social' : undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-6 border border-line rounded-lg backdrop-blur-sm bg-panel hover:bg-accent/10 hover:border-control transition-all duration-300 group"
              aria-label={tr ? `Gelibolu · ${social.name}` : social.label}
              style={accentStyle(social.accent)}
            >
              <social.icon className="w-8 h-8 mb-3 text-accent transition-transform group-hover:scale-110" />
              <span className="font-mono text-sm text-zinc-300 group-hover:text-ink transition-colors">
                {social.name}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}