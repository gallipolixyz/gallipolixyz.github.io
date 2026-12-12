import type { SiteLanguage } from '../data/siteLanguage';
import { pageCopy } from '../data/siteCopy';
import { RecentCommunityVideos } from './LatestContent';
import { Link } from 'react-router-dom';
import { telegramUrl } from '../data/communityChannels';
import { eventPath } from '../data/routes';
import { normalizeSearch } from '../utils/search';
import { useState, useMemo } from 'react';
import { Calendar, Filter, Search, Clock, TrendingUp } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { Event } from '../types/event';
import { getUpcomingEvents, getPastEvents, getAllEvents } from '../data/events';
import { motion } from 'framer-motion';

const eventTypeLabels = { training: 'Training', webinar: 'Webinar', ctf: 'CTF', meetup: 'Meetup', conference: 'Conference' };
const eventDifficultyLabels = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
type TabType = 'all' | 'upcoming' | 'past';

export function Events({ language = 'en' }: { language?: SiteLanguage }) {
  const tr = language === 'tr';
  const copy = pageCopy[language].events;
  const types = tr ? { training: 'Eğitim', webinar: 'Webinar', ctf: 'CTF', meetup: 'Buluşma', conference: 'Konferans' } : eventTypeLabels;
  const levels = tr ? { beginner: 'Başlangıç', intermediate: 'Orta', advanced: 'İleri' } : eventDifficultyLabels;
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<Event['type'] | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Event['difficulty'] | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState('All Tags');

  const upcomingEvents = getUpcomingEvents();
  const pastEvents = getPastEvents();
  const allEvents = getAllEvents();
  const availableDifficulties = new Set<string>(allEvents.map((event) => event.difficulty));
  const availableTypes = new Set<string>(allEvents.map((event) => event.type));
  const recentRecording = pastEvents.find(({ youtubeUrl }) => youtubeUrl);

  // Tüm etkinliklerden benzersiz etiketleri (tags) topluyoruz
  const tags = ['All Tags', ...Array.from(new Set(allEvents.flatMap((e) => e.tags || [])))];

  const currentEvents = useMemo(() => {
    if (activeTab === 'upcoming') return upcomingEvents;
    if (activeTab === 'past') return pastEvents;
    return allEvents;
  }, [activeTab, upcomingEvents, pastEvents, allEvents]);

  const filteredEvents = useMemo(() => {
    return currentEvents.filter(event => {
      const matchesSearch = normalizeSearch([event.title, event.description, ...event.tags].join(' ')).includes(normalizeSearch(searchTerm));

      const matchesType = selectedType === 'all' || event.type === selectedType;
      const matchesDifficulty = selectedDifficulty === 'all' || event.difficulty === selectedDifficulty;
      const matchesTag = selectedTag === 'All Tags' || (event.tags && event.tags.includes(selectedTag));

      return matchesSearch && matchesType && matchesDifficulty && matchesTag;
    });
  }, [currentEvents, searchTerm, selectedType, selectedDifficulty, selectedTag]);

  return (
    <div className="min-h-screen bg-canvas text-ink py-12">
      <div className="container mx-auto px-4 max-w-6xl">

        <header className="page-masthead mb-6 sm:mb-8">
          <h1 className="text-4xl font-bold md:text-5xl">{copy.title}</h1>
          <p className="mx-auto mt-4 max-w-xl font-mono text-base leading-relaxed text-muted sm:text-lg">
            {copy.intro}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            <a href={telegramUrl} className="brand-action rounded-lg px-4 py-2" data-track="join_click" data-placement="events">{tr ? "Duyuruları Telegram’da takip et" : "Get event announcements on Telegram"}</a>
            {recentRecording && <Link className="text-brand underline px-2 py-2" to={eventPath(recentRecording.id)} data-track="content_next" data-placement="events">{tr ? "Son etkinlik kaydını izle" : "Watch the latest event recording"}</Link>}
          </div>
          {upcomingEvents.length === 0 && <p className="mt-4 text-sm text-muted">{tr ? "Sıradaki etkinliğin tarihi henüz belli değil." : "We haven’t announced the next event yet."}</p>}
        </header>

        <RecentCommunityVideos language={language} />

        {/* İstatistik Paneli */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-3 gap-2 sm:gap-6 mb-6 sm:mb-10"
        >
          <div className="bg-emerald-400/5 border border-emerald-400/30 rounded-lg px-1.5 py-3 text-center backdrop-blur-sm sm:p-6">
            <TrendingUp className="mx-auto mb-1 h-5 w-5 sm:mb-2 sm:h-8 sm:w-8 text-emerald-400" />
            <div className="text-xl font-bold text-ink sm:text-3xl">{upcomingEvents.length}</div>
            <div className="text-xs font-mono sm:text-sm text-emerald-400/80 mt-1">{tr ? "Yaklaşan" : "Upcoming events"}</div>
          </div>
          <div className="bg-violet-400/5 border border-violet-400/30 rounded-lg px-1.5 py-3 text-center backdrop-blur-sm sm:p-6">
            <Clock className="mx-auto mb-1 h-5 w-5 sm:mb-2 sm:h-8 sm:w-8 text-violet-400" />
            <div className="text-xl font-bold text-ink sm:text-3xl">{pastEvents.length}</div>
            <div className="text-xs font-mono sm:text-sm text-violet-400/80 mt-1">{tr ? "Geçmiş" : "Past events"}</div>
          </div>
          <div className="bg-black/40 border border-line rounded-lg px-1.5 py-3 text-center backdrop-blur-sm sm:p-6">
            <Calendar className="mx-auto mb-1 h-5 w-5 sm:mb-2 sm:h-8 sm:w-8 text-brand" />
            <div className="text-xl font-bold text-ink sm:text-3xl">{allEvents.length}</div>
            <div className="text-xs font-mono sm:text-sm text-muted mt-1">{tr ? "Toplam" : "Total events"}</div>
          </div>
        </motion.div>

        {/* Sekme Yapısı */}
        <div className="flex justify-center mb-8">
          <div className="grid w-full max-w-md grid-cols-3 gap-1 rounded-lg border border-line bg-black/60 p-1 backdrop-blur-sm sm:w-auto sm:gap-2">
            <button
              onClick={() => setActiveTab('all')}
              aria-pressed={activeTab === 'all'}
              className={`rounded px-1 py-2 font-mono text-xs transition-colors sm:px-6 sm:text-sm ${
                activeTab === 'all'
                  ? 'bg-brand/20 border border-line text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tr ? "Tümü" : "All"} ({allEvents.length})
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              aria-pressed={activeTab === 'upcoming'}
              className={`rounded px-1 py-2 font-mono text-xs transition-colors sm:px-6 sm:text-sm ${
                activeTab === 'upcoming'
                  ? 'bg-emerald-400/15 border border-emerald-400/50 text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tr ? "Yaklaşan" : "Upcoming"} ({upcomingEvents.length})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              aria-pressed={activeTab === 'past'}
              className={`rounded px-1 py-2 font-mono text-xs transition-colors sm:px-6 sm:text-sm ${
                activeTab === 'past'
                  ? 'bg-violet-400/15 border border-violet-400/50 text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tr ? "Geçmiş" : "Past"} ({pastEvents.length})
            </button>
          </div>
        </div>

        {/* Filtreler (Search, Tag, Type, Level) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          {/* Arama Çubuğu */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <input
              type="search" aria-label={tr ? "Etkinliklerde ara" : "Search events"}
              placeholder={tr ? "Bir konu ya da etkinlik ara" : "Try a topic or event name"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink placeholder-muted focus:border-brand transition-colors"
            />
          </div>

          {/* Tag Filtresi */}
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <select aria-label={tr ? "Etikete göre filtrele" : "Filter by event topic"}
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full pl-10 pr-6 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink focus:border-brand transition-colors appearance-none cursor-pointer truncate"
            >
              {tags.map((tag, index) => (
                <option key={index} value={tag} className="bg-canvas text-ink">
                  {tag === 'All Tags' ? (tr ? 'Tüm etiketler' : 'All tags') : `#${tag}`}
                </option>
              ))}
            </select>
          </div>

          {/* Tür Filtresi */}
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <select aria-label={tr ? "Türe göre filtrele" : "Filter by event type"}
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as Event['type'] | 'all')}
              className="w-full pl-10 pr-6 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink focus:border-brand transition-colors appearance-none cursor-pointer truncate"
            >
              <option value="all">{tr ? "Tüm türler" : "All types"}</option>
              {Object.entries(types).filter(([value]) => availableTypes.has(value)).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {/* Zorluk / Seviye Filtresi */}
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <select aria-label={tr ? "Seviyeye göre filtrele" : "Filter by event level"}
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as Event['difficulty'] | 'all')}
              className="w-full pl-10 pr-6 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink focus:border-brand transition-colors appearance-none cursor-pointer truncate"
            >
              <option value="all">{tr ? "Tüm seviyeler" : "All levels"}</option>
              {Object.entries(levels).filter(([value]) => availableDifficulties.has(value)).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Liste */}
        <motion.section layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.length > 0 ? (
            filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} language={language} />
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 text-center py-20 bg-black/20 border border-line rounded-lg">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-brand/30" />
              <h2 className="text-xl font-bold text-ink mb-2">{activeTab === 'upcoming' && !upcomingEvents.length ? (tr ? 'Sıradaki etkinliğin tarihi henüz belli değil' : 'We haven’t announced the next event yet') : (tr ? 'Bu aramayla bir etkinlik bulamadık' : 'We didn’t find any events with these filters')}</h2>
              {activeTab === 'upcoming' && !upcomingEvents.length
                ? <button className="text-brand underline" onClick={() => setActiveTab('past')}>{tr ? "Geçmiş etkinliklere bak" : "Browse past events"}</button>
                : <button className="text-brand underline" onClick={() => { setSearchTerm(''); setSelectedType('all'); setSelectedDifficulty('all'); setSelectedTag('All Tags'); }}>{tr ? "Filtreleri temizle" : "Clear filters"}</button>}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}