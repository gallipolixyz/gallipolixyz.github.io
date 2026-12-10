import { turkishGuide } from '../data/turkishGuide';
import type { SiteLanguage } from '../data/siteLanguage';
import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { accentStyle, type Accent } from '../utils/accent';
import '../index.css';

interface Mentor {
    name: string;
    role: string;
    roleTr?: string;
    bio: string;
    bioTr?: string;
    image: string;
    link: string;
    accent?: Accent;
}

interface Props {
    mentors: Mentor[];
    language?: SiteLanguage;
}

export const MentorSlider: React.FC<Props> = ({ mentors, language = 'en' }) => {
    const tr = language === 'tr';
    const scrollRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            const scrollAmount = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
            scrollRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="w-full py-12 md:py-24 relative bg-canvas">
            <h2 className="text-2xl md:text-4xl font-mono font-extrabold text-center mb-8 md:mb-12 text-ink drop-shadow">{tr ? "Mentorlarımız" : "Meet the mentors"}</h2>

            <p className="text-center max-w-3xl mx-auto mb-12 md:mb-16 text-sm md:text-lg font-mono text-zinc-300 leading-relaxed px-4">
                {tr ? "Mentorlarımız işlerinde ve derslerinde neler denediklerini bizimle paylaşıyor. Bir konu ilgini çekerse kartındaki kaynaklardan başlayabilirsin." : "Our mentors share what they’ve tried at work and in the classroom. If a topic catches your eye, start with the resources on their card."}
            </p>

            {/* Slider Container with Navigation */}
            <div className="relative max-w-6xl mx-auto px-4 md:px-0">
                {/* Navigation Arrows */}
                <div className="absolute left-2 md:-left-16 top-1/2 transform -translate-y-1/2 z-10">
                    <button
                        aria-label={tr ? "Önceki mentorlar" : "Previous mentors"} onClick={() => scroll('left')}
                        className="bg-black/80 hover:bg-ink/10 transition-all duration-300 p-2 md:p-3 rounded-full border border-control hover:border-control shadow-lg hover:shadow-cyan-500/25"
                    >
                        <ChevronLeft className="text-ink w-5 h-5 md:w-6 md:h-6" />
                    </button>
                </div>

                <div className="absolute right-2 md:-right-16 top-1/2 transform -translate-y-1/2 z-10">
                    <button
                        aria-label={tr ? "Sonraki mentorlar" : "Next mentors"} onClick={() => scroll('right')}
                        className="bg-black/80 hover:bg-ink/10 transition-all duration-300 p-2 md:p-3 rounded-full border border-control hover:border-control shadow-lg hover:shadow-cyan-500/25"
                    >
                        <ChevronRight className="text-ink w-5 h-5 md:w-6 md:h-6" />
                    </button>
                </div>

                {/* Slider */}
                <div
                    ref={scrollRef}
                    className="flex gap-4 md:gap-8 overflow-x-scroll overflow-y-hidden scrollbar-none scroll-smooth snap-x snap-mandatory"
                    style={{ scrollBehavior: 'smooth' }}
                >
                    {mentors.map((mentor, idx) => (
                        <motion.div
                            key={idx}
                            style={accentStyle(mentor.accent ?? 'cyan')}
                            className="min-w-[240px] md:min-w-[280px] max-w-[240px] md:max-w-[280px] bg-panel border border-line rounded-xl shadow-xl p-4 md:p-6 flex flex-col items-center justify-between hover:border-control transition-all duration-300 snap-center"
                            whileHover={{ scale: 1.02 }}
                        >
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-4 border-line mb-3 md:mb-4">
                                <img src={mentor.image} alt={mentor.name} className="w-full h-full object-cover" />
                            </div>
                            <h3 className="text-base md:text-lg font-bold text-ink text-center mb-1">{mentor.name}</h3>
                            <p className="text-sm md:text-md font-mono text-accent text-center mb-2">{tr ? (mentor.roleTr ?? mentor.role) : mentor.role}</p>
                            <p className="text-xs md:text-sm font-mono text-zinc-400 text-center mb-3 md:mb-4 line-clamp-3 md:line-clamp-4">{tr ? (mentor.bioTr ?? mentor.bio) : mentor.bio}</p>
                            <a
                                href={tr ? `${turkishGuide.path}#${mentor.link.split("#")[1]}` : mentor.link}
                                aria-label={tr ? `Kaynaklara bak · ${mentor.name}` : `Explore related resources for ${mentor.role}`} hrefLang={language}
                                className="flex items-center gap-1 text-accent hover:text-ink transition font-mono text-sm md:text-md"
                            >
                                {tr ? "Kaynaklara bak" : "Explore related resources"}
                                <span aria-hidden="true" className="text-sm md:text-base">→</span>
                            </a>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};
