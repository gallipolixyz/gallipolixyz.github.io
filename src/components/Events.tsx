import { useState, useMemo } from 'react';
import { Calendar, Filter, Search, Clock, TrendingUp } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { Event } from '../types/event';
import { getUpcomingEvents, getPastEvents, getAllEvents } from '../data/events';
import { motion } from 'framer-motion';

type TabType = 'all' | 'upcoming' | 'past';

export function Events() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<Event['type'] | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Event['difficulty'] | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState('All Tags');

  const upcomingEvents = getUpcomingEvents();
  const pastEvents = getPastEvents();
  const allEvents = getAllEvents();

  // Tüm etkinliklerden benzersiz etiketleri (tags) topluyoruz
  const tags = ['All Tags', ...Array.from(new Set(allEvents.flatMap((e) => e.tags || [])))];

  const currentEvents = useMemo(() => {
    if (activeTab === 'upcoming') return upcomingEvents;
    if (activeTab === 'past') return pastEvents;
    return allEvents;
  }, [activeTab, upcomingEvents, pastEvents, allEvents]);

  const filteredEvents = useMemo(() => {
    return currentEvents.filter(event => {
      const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = selectedType === 'all' || event.type === selectedType;
      const matchesDifficulty = selectedDifficulty === 'all' || event.difficulty === selectedDifficulty;
      const matchesTag = selectedTag === 'All Tags' || (event.tags && event.tags.includes(selectedTag));

      return matchesSearch && matchesType && matchesDifficulty && matchesTag;
    });
  }, [currentEvents, searchTerm, selectedType, selectedDifficulty, selectedTag]);

  return (
    <div className="min-h-screen bg-canvas text-ink py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        
        {/* İstatistik Paneli */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <div className="bg-emerald-400/5 border border-emerald-400/30 rounded-lg p-6 text-center backdrop-blur-sm">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
            <div className="text-3xl font-bold text-ink">{upcomingEvents.length}</div>
            <div className="text-sm font-mono text-emerald-400/80 mt-1">Upcoming Events</div>
          </div>
          <div className="bg-violet-400/5 border border-violet-400/30 rounded-lg p-6 text-center backdrop-blur-sm">
            <Clock className="w-8 h-8 mx-auto mb-2 text-violet-400" />
            <div className="text-3xl font-bold text-ink">{pastEvents.length}</div>
            <div className="text-sm font-mono text-violet-400/80 mt-1">Past Events</div>
          </div>
          <div className="bg-black/40 border border-line rounded-lg p-6 text-center backdrop-blur-sm">
            <Calendar className="w-8 h-8 mx-auto mb-2 text-brand" />
            <div className="text-3xl font-bold text-ink">{allEvents.length}</div>
            <div className="text-sm font-mono text-muted mt-1">Total Events</div>
          </div>
        </motion.div>

        {/* Sekme Yapısı */}
        <div className="flex justify-center mb-8">
          <div className="bg-black/60 border border-line p-1 rounded-lg flex gap-2 backdrop-blur-sm">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-2 rounded font-mono text-sm transition-all ${
                activeTab === 'all'
                  ? 'bg-brand/20 border border-line text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              All ({allEvents.length})
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-2 rounded font-mono text-sm transition-all ${
                activeTab === 'upcoming'
                  ? 'bg-emerald-400/15 border border-emerald-400/50 text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Upcoming ({upcomingEvents.length})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`px-6 py-2 rounded font-mono text-sm transition-all ${
                activeTab === 'past'
                  ? 'bg-violet-400/15 border border-violet-400/50 text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Past ({pastEvents.length})
            </button>
          </div>
        </div>

        {/* Filtreler (Search, Tag, Type, Level) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          {/* Arama Çubuğu */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink placeholder-muted focus:border-brand transition-colors"
            />
          </div>

          {/* Tag Filtresi */}
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full pl-10 pr-6 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink focus:border-brand transition-colors appearance-none cursor-pointer truncate"
            >
              {tags.map((tag, index) => (
                <option key={index} value={tag} className="bg-canvas text-ink">
                  {tag === 'All Tags' ? tag : `#${tag}`}
                </option>
              ))}
            </select>
          </div>

          {/* Tür Filtresi */}
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as Event['type'] | 'all')}
              className="w-full pl-10 pr-6 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink focus:border-brand transition-colors appearance-none cursor-pointer truncate"
            >
              <option value="all">All Types</option>
              <option value="training">Training</option>
              <option value="webinar">Webinar</option>
              <option value="ctf">CTF</option>
              <option value="meetup">Meetup</option>
              <option value="conference">Conference</option>
            </select>
          </div>

          {/* Zorluk / Seviye Filtresi */}
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 w-4 h-4 text-brand/50" />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as Event['difficulty'] | 'all')}
              className="w-full pl-10 pr-6 py-2.5 bg-black/40 border border-control rounded font-mono text-sm text-ink focus:border-brand transition-colors appearance-none cursor-pointer truncate"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Liste */}
        <motion.section layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.length > 0 ? (
            filteredEvents.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} />
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 text-center py-20 bg-black/20 border border-line rounded-lg">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-brand/30" />
              <h3 className="text-xl font-bold text-ink mb-2">No Events Found</h3>
              <p className="font-mono text-muted">
                No events match your current filter criteria.
              </p>
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}