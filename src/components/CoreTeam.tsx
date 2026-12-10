import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CardAnimation } from '../components/CardAnimation';
import { ScrollAnimation } from '../components/ScrollAnimation';
import { MentorSlider } from '../components/MentorSlider';
import '../index.css';
import { ArrowRight } from 'lucide-react';
import { accentRgba, accentStyle, type Accent } from '../utils/accent';

const mentors = [
  {
    name: 'Ömer Çıtak',
    role: 'WebSec Team Mentor',
    accent: 'sky' as Accent,
    bio: 'Senior Application Security Engineer',
    image: '/img/omer.jpeg',
    link: '/coming-soon',
  },
  {
    name: 'Evren Yalçın',
    role: 'AI Security Team Mentor',
    accent: 'fuchsia' as Accent,
    bio: 'AI Red Teaming | Application Security',
    image: '/img/evren.jpg',
    link: '/coming-soon',
  },
  {
    name: 'Kaan Özdinçer',
    role: 'Open Source Team Mentor',
    accent: 'amber' as Accent,
    bio: 'DevOps & Platform Engineer',
    image: '/img/kaan-ozdincer.jpeg',
    link: '/coming-soon',
  },
  {
    name: 'Necdet Yücel',
    role: 'Linux Team Mentor',
    accent: 'emerald' as Accent,
    bio: 'Instructor at Çanakkale Onsekiz Mart University',
    image: '/img/necdet.jpg',
    link: '/coming-soon',
  },
  {
    name: 'Sarp Dora Yönden',
    role: 'Bug Bounty Team Mentor',
    accent: 'orange' as Accent,
    bio: 'Cyber Security Researcher',
    image: '/img/sarp.png',
    link: '/coming-soon',
  },
];

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

// Founders amber, team leads violet, everyone else in the brand cyan.
const roleAccent = (role: string): Accent => {
  if (role === 'Founder' || role === 'Community Leader') return 'amber';
  if (role.endsWith('Team Lead')) return 'violet';
  return 'cyan';
};

const team: TeamMember[] = [
  {
    name: 'MG',
    role: 'Founder',
    bio: '',
    image: '/img/mg.jpg',
    linkedin: 'https://www.linkedin.com/in/mgogebakan/',
  },
  {
    name: 'k4yra',
    role: 'Community Leader',
    bio: '',
    image: '/img/pp2.jpeg',
    linkedin: 'https://www.linkedin.com/in/kayra-öksüz-ab061a1ba',
  },
  {
    name: 'ss',
    role: 'Beta Team Lead',
    bio: '',
    image: '/img/emre.jpg',
    linkedin: 'https://www.linkedin.com/in/güven-emre-keskin-553160294/',
  },
  {
    name: 'simi',
    role: 'Alpha Team Lead',
    bio: '',
    image: '/img/simi.jpg',
    linkedin: 'https://www.linkedin.com/in/simge-yigit-simiv/',
  },
  {
    name: 'Meryem',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/meryem.png',
    linkedin: 'https://www.linkedin.com/in/meryem-%C5%9Fahin-027a5a2a6/'
  },
  {
    name: 'bade',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/Bade.jpg',
    linkedin: 'https://www.linkedin.com/in/bagdagul-caglar-'
  },
  {
    name: 'sebü',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/Sebu.jpeg',
    linkedin: 'https://www.linkedin.com/in/sebahat-k-929b45375'
  },
  {
    name: 'hinula',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/hinula.jpg',
    linkedin: 'https://www.linkedin.com/in/hiranurgemalmaz',
  },
    {
    name: 'Griffin',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/ayman-balbale.jpg',
    linkedin: 'https://www.linkedin.com/in/aymaan-balbale-4468b2336',
  },
    {
    name: 'lambert',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/kadir-kayacan.jpg',
    linkedin: 'https://www.linkedin.com/in/kadirkayacan',
  },
    {
    name: 'burak',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/burak.jpg',
    linkedin: 'https://www.linkedin.com/in/burak-kira%C3%A7-51b80a386',
  },
    {
    name: 'onur',
    role: 'Champions Team Member',
    bio: '',
    image: '/img/onur.jpg',
    linkedin: 'https://www.linkedin.com/in/onurkutuk',
  }

];

export const CoreTeam: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  return (
    <div className="min-h-screen bg-black text-custom-cyan pt-28 pb-20 flex flex-col items-center justify-center relative">
      <div className="container mx-auto px-4 max-w-6xl">
        <ScrollAnimation>
          <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-6 tracking-tight font-mono drop-shadow-[0_2px_16px_rgba(0,255,255,0.2)]">
            Our Team_
          </h1>
          <p className="text-center max-w-3xl mx-auto mb-16 text-lg font-mono text-zinc-300 leading-relaxed">
            Meet the core team behind Gallipoli — a group of passionate, creative, and experienced professionals dedicated to cybersecurity excellence.
          </p>
        </ScrollAnimation>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {team.map((member, index) => (
            <CardAnimation key={member.name} index={index}>
              <motion.div
                style={accentStyle(roleAccent(member.role))}
                className="bg-black border-2 border-accent/40 rounded-xl shadow-[0_0_16px_2px_rgb(var(--accent)/0.10)] overflow-hidden transition-all duration-300 hover:border-accent hover:shadow-[0_0_32px_8px_rgb(var(--accent)/0.25)] flex flex-col items-center p-6 h-[340px] cursor-pointer"
                whileHover={{ scale: 1.02, boxShadow: `0 0 32px 4px ${accentRgba(roleAccent(member.role), 0.25)}` }}
                onClick={() => setOpenIndex(index)}
              >
                <div className="w-20 h-20 aspect-square rounded-full overflow-hidden border-4 border-accent/40 mb-5 shadow-md bg-black shrink-0">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + member.name + '&background=000&color=0ff';
                    }}
                  />
                </div>
                <h2 className="text-lg font-bold mb-2 text-center font-mono text-white drop-shadow">{member.name}</h2>
                <p className="mb-3 rounded-full border border-accent/30 bg-accent/10 px-3 py-0.5 text-center font-mono text-xs text-accent">{member.role}</p>
                <p
                  className="text-zinc-400 text-center font-mono text-sm mb-4 flex-1"
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {member.bio}
                </p>
                <div className="flex gap-3 mt-auto">
                  {member.linkedin && (
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white transition text-lg">
                      <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.76 0-5 2.24-5 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5v-14c0-2.76-2.24-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.27c-.966 0-1.75-.79-1.75-1.76s.784-1.76 1.75-1.76 1.75.79 1.75 1.76-.784 1.76-1.75 1.76zm13.5 11.27h-3v-5.6c0-1.34-.03-3.07-1.87-3.07-1.87 0-2.16 1.46-2.16 2.97v5.7h-3v-10h2.89v1.36h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.59v5.61z" /></svg>
                    </a>
                  )}
                </div>
              </motion.div>
            </CardAnimation>
          ))}
        </motion.div>
        <div className="h-8 md:h-12" />
        <div
          className="mx-auto max-w-6xl w-full flex gap-6 sm:gap-8 px-10 sm:px-8 md:px-12 lg:px-20 overflow-x-auto scrollbar-hide scroll-smooth"
          style={{ scrollBehavior: 'smooth' }}>
          <MentorSlider mentors={mentors} />
        </div>
      </div>
      <AnimatePresence>
        {openIndex !== null && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpenIndex(null)}
            />
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center px-4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div style={accentStyle(roleAccent(team[openIndex].role))} className="relative bg-black border-2 border-accent rounded-2xl shadow-2xl p-10 max-w-md w-full flex flex-col items-center">
                <button
                  className="absolute top-3 right-3 text-accent text-2xl hover:text-white transition"
                  onClick={() => setOpenIndex(null)}
                  aria-label="Kapat"
                >
                  &times;
                </button>
                <div className="w-28 h-28 aspect-square rounded-full overflow-hidden border-4 border-accent/50 mb-6 shadow-md bg-black shrink-0">
                  <img
                    src={team[openIndex].image}
                    alt={team[openIndex].name}
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + team[openIndex].name + '&background=000&color=0ff';
                    }}
                  />
                </div>
                <h2 className="text-2xl font-bold mb-1 text-center font-mono text-white drop-shadow">{team[openIndex].name}</h2>
                <p className="mb-3 rounded-full border border-accent/30 bg-accent/10 px-3 py-0.5 text-center font-mono text-sm text-accent">{team[openIndex].role}</p>
                <p className="text-zinc-300 text-center font-mono text-base mb-4">{team[openIndex].bio}</p>
                <div className="flex gap-3 mt-auto">
                  {team[openIndex].linkedin && (
                    <a href={team[openIndex].linkedin} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-white transition text-xl">
                      <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.76 0-5 2.24-5 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5v-14c0-2.76-2.24-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.27c-.966 0-1.75-.79-1.75-1.76s.784-1.76 1.75-1.76 1.75.79 1.75 1.76-.784 1.76-1.75 1.76zm13.5 11.27h-3v-5.6c0-1.34-.03-3.07-1.87-3.07-1.87 0-2.16 1.46-2.16 2.97v5.7h-3v-10h2.89v1.36h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.59v5.61z" /></svg>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-16 w-full"
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="bg-black border-2 border-custom-cyan/40 rounded-2xl shadow-[0_0_16px_2px_rgba(0,255,255,0.10)] hover:border-custom-cyan hover:shadow-[0_0_32px_8px_rgba(0,255,255,0.25)] p-8 flex flex-col items-center text-center transition-all duration-300">
            <h2 className="text-2xl font-bold text-white mb-4 font-mono drop-shadow">Join Our Mission_</h2>
            <p className="font-mono text-zinc-300 mb-6 max-w-2xl">
              Be part of our growing community — get updates on events, collaborate with mentors,
              and contribute to shaping the future of cybersecurity.
            </p>
            <a
              href="https://t.me/gallipolixyz"
              target="_blank"
              rel="noopener noreferrer"
              className="click-ripple interactive-hover inline-flex items-center px-6 py-3 bg-custom-cyan/10 border border-custom-cyan/50 rounded-lg font-mono text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all"
            >
              Join Community
              <ArrowRight className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </motion.section>

    </div>
  );
};

export default CoreTeam;
