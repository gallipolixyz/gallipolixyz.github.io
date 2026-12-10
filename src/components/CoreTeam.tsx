import { beginnerGuide } from '../data/beginnerGuide';
import React from 'react';
import { motion } from 'framer-motion';
import { CardAnimation } from '../components/CardAnimation';
import { ScrollAnimation } from '../components/ScrollAnimation';
import { MentorSlider } from '../components/MentorSlider';
import '../index.css';
import { ArrowRight } from 'lucide-react';
import { accentStyle, type Accent } from '../utils/accent';

const mentors = [
  {
    name: 'Ömer Çıtak',
    role: 'WebSec Team Mentor',
    accent: 'sky' as Accent,
    bio: 'Senior Application Security Engineer',
    image: '/img/omer.jpeg',
    link: `${beginnerGuide.path}#application-security`,
  },
  {
    name: 'Evren Yalçın',
    role: 'AI Security Team Mentor',
    accent: 'fuchsia' as Accent,
    bio: 'AI Red Teaming | Application Security',
    image: '/img/evren.jpg',
    link: `${beginnerGuide.path}#cloud-and-ai`,
  },
  {
    name: 'Kaan Özdinçer',
    role: 'Open Source Team Mentor',
    accent: 'amber' as Accent,
    bio: 'DevOps & Platform Engineer',
    image: '/img/kaan-ozdincer.jpeg',
    link: `${beginnerGuide.path}#data-skills`,
  },
  {
    name: 'Necdet Yücel',
    role: 'Linux Team Mentor',
    accent: 'emerald' as Accent,
    bio: 'Instructor at Çanakkale Onsekiz Mart University',
    image: '/img/necdet.jpg',
    link: `${beginnerGuide.path}#ag-ve-web`,
  },
  {
    name: 'Sarp Dora Yönden',
    role: 'Bug Bounty Team Mentor',
    accent: 'orange' as Accent,
    bio: 'Cyber Security Researcher',
    image: '/img/sarp.png',
    link: `${beginnerGuide.path}#application-security`,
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
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-canvas text-ink pt-28 pb-20 flex flex-col items-center justify-center relative">
      <div className="container mx-auto px-4 max-w-6xl">
        <ScrollAnimation>
          <header className="page-masthead mb-8">
            <h1 className="mb-4 text-4xl font-extrabold tracking-tight font-mono md:text-5xl">
              Our Team_
            </h1>
            <p className="mx-auto max-w-2xl font-mono text-base leading-relaxed text-muted sm:text-lg">
              The core team supports Gallipoli’s publications, broadcasts and community. Mentors bring experience from their security and technology fields. Volunteers can propose an article, a talk or a project.
            </p>
            <a href="/community/#contribute" className="mt-4 inline-block text-brand underline" data-track="contribution_start" data-placement="team">Explore ways to contribute</a>
          </header>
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
                className="bg-canvas border-2 border-line rounded-xl overflow-hidden transition-all duration-300 hover:border-control flex flex-col items-center p-6 min-h-56"
              >
                <div className="w-20 h-20 aspect-square rounded-full overflow-hidden border-4 border-line mb-5 shadow-md bg-canvas shrink-0">
                  <img
                    src={member.image} loading="lazy" decoding="async"
                    alt=""
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + member.name + '&background=000&color=0ff';
                    }}
                  />
                </div>
                <h2 className="text-lg font-bold mb-2 text-center font-mono text-ink drop-shadow">{member.name}</h2>
                <p className="mb-3 rounded-full border border-line bg-panel px-3 py-0.5 text-center font-mono text-xs text-accent">{member.role}</p>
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
                    <a aria-label={`LinkedIn profile for ${member.name}`} href={member.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-ink transition text-lg">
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
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-16 w-full"
      >
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="bg-canvas border-2 border-line rounded-2xl hover:border-control p-8 flex flex-col items-center text-center transition-all duration-300">
            <h2 className="text-2xl font-bold text-ink mb-4 font-mono drop-shadow">Join Our Mission_</h2>
            <p className="font-mono text-zinc-300 mb-6 max-w-2xl">
              Be part of our growing community — get updates on events, collaborate with mentors,
              and contribute to shaping the future of cybersecurity.
            </p>
            <a
              href="https://t.me/gallipolixyz"
              target="_blank"
              rel="noopener noreferrer"
              className="click-ripple interactive-hover inline-flex items-center px-6 py-3 bg-brand/10 border border-line rounded-lg font-mono text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all"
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
