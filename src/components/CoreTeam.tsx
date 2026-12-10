import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CardAnimation } from '../components/CardAnimation';
import { ScrollAnimation } from '../components/ScrollAnimation';
import { MentorSlider } from '../components/MentorSlider';
import '../index.css';
import { ArrowRight } from 'lucide-react';

const mentors = [
  {
    name: 'Ömer Çıtak',
    role: 'WebSec Team Mentor',
    bio: 'Senior Application Security Engineer',
    image: '/img/omer.jpeg',
    link: '/coming-soon',
  },
  {
    name: 'Evren Yalçın',
    role: 'AI Security Team Mentor',
    bio: 'AI Red Teaming | Application Security',
    image: '/img/evren.jpg',
    link: '/coming-soon',
  },
  {
    name: 'Kaan Özdinçer',
    role: 'Open Source Team Mentor',
    bio: 'DevOps & Platform Engineer',
    image: '/img/kaan-ozdincer.jpeg',
    link: '/coming-soon',
  },
  {
    name: 'Necdet Yücel',
    role: 'Linux Team Mentor',
    bio: 'Instructor at Çanakkale Onsekiz Mart University',
    image: '/img/necdet.jpg',
    link: '/coming-soon',
  },
  {
    name: 'Sarp Dora Yönden',
    role: 'Bug Bounty Team Mentor',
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeMember = openIndex === null ? null : team[openIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (activeMember && dialog && !dialog.open) dialog.showModal();
  }, [activeMember]);

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-black text-custom-cyan pt-28 pb-20 flex flex-col items-center justify-center relative">
      <div className="container mx-auto px-4 max-w-6xl">
        <ScrollAnimation>
          <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-6 tracking-tight font-mono drop-shadow-[0_2px_16px_rgba(0,255,255,0.2)]">
            Our Team_
          </h1>
          <p className="text-center max-w-3xl mx-auto mb-16 text-lg font-mono text-custom-cyan/90 leading-relaxed">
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
                className="bg-black border-2 border-custom-cyan/40 rounded-xl shadow-[0_0_16px_2px_rgba(0,255,255,0.10)] overflow-hidden transition-all duration-300 hover:border-custom-cyan hover:shadow-[0_0_32px_8px_rgba(0,255,255,0.25)] flex flex-col items-center p-6 min-h-[340px]"
                whileHover={{ scale: 1.02, boxShadow: '0 0 32px 4px rgba(0,255,255,0.25)' }}
              >
                <div className="w-20 h-20 aspect-square rounded-full overflow-hidden border-4 border-custom-cyan/30 mb-5 shadow-md bg-black shrink-0">
                  <img
                    src={member.image}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith('/favicon.ico')) e.currentTarget.src = '/favicon.ico';
                    }}
                  />
                </div>
                <h2 className="text-lg font-bold mb-2 text-center font-mono text-white drop-shadow">{member.name}</h2>
                <p className="text-custom-cyan/70 font-mono text-sm mb-3 text-center">{member.role}</p>
                <p
                  className="text-custom-cyan/80 text-center font-mono text-sm mb-4 flex-1"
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
                <div className="mt-auto flex items-center gap-3">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`View profile for ${member.name}`}
                    onClick={() => setOpenIndex(index)}
                    className="rounded border border-custom-cyan/60 px-3 py-1 text-sm hover:bg-custom-cyan/10"
                  >
                    View profile
                  </button>
                  {member.linkedin && (
                    <a href={member.linkedin} aria-label={`${member.name} on LinkedIn`} target="_blank" rel="noopener noreferrer" className="hover:text-fuchsia-400 transition text-lg">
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
      {activeMember && (
        <dialog
          ref={dialogRef}
          aria-labelledby="team-profile-name"
          onClose={() => setOpenIndex(null)}
          className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border-2 border-custom-cyan bg-black p-6 text-center text-custom-cyan shadow-2xl backdrop:bg-black/70 sm:p-10"
        >
          <form method="dialog" className="mb-3 text-right">
            <button type="submit" className="rounded border border-custom-cyan/60 px-3 py-1 hover:bg-custom-cyan/10">
              Close profile
            </button>
          </form>
          <img
            src={activeMember.image}
            alt=""
            className="mx-auto mb-4 h-28 w-28 rounded-full border-4 border-custom-cyan/50 object-cover"
            onError={(event) => {
              if (!event.currentTarget.src.endsWith('/favicon.ico')) event.currentTarget.src = '/favicon.ico';
            }}
          />
          <h2 id="team-profile-name" className="mb-2 text-2xl font-bold text-white">{activeMember.name}</h2>
          <p className="mb-3 font-mono text-sm">{activeMember.role}</p>
          {activeMember.bio && <p className="mb-4 text-white">{activeMember.bio}</p>}
          {activeMember.linkedin && (
            <a href={activeMember.linkedin} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              {activeMember.name} on LinkedIn
            </a>
          )}
        </dialog>
      )}

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-16 w-full"
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="bg-black border-2 border-custom-cyan/40 rounded-2xl shadow-[0_0_16px_2px_rgba(0,255,255,0.10)] hover:border-custom-fusion hover:shadow-[0_0_32px_8px_rgba(0,255,255,0.25)] p-8 flex flex-col items-center text-center transition-all duration-300">
            <h2 className="text-2xl font-bold text-white mb-4 font-mono drop-shadow">Join Our Mission_</h2>
            <p className="font-mono text-custom-cyan/90 mb-6 max-w-2xl">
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

    </main>
  );
};

export default CoreTeam;
