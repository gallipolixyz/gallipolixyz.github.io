import type { SiteLanguage } from '../data/siteLanguage';
import { Calendar, Clock, MapPin, Users, ArrowRight, BookOpen, Shield, Target, Coffee, Globe, Video } from 'lucide-react';
import { Event } from '../types/event';
import { Link } from 'react-router-dom';
import { eventPath } from '../data/routes';

interface EventCardProps {
  event: Event;
  language?: SiteLanguage;
}

const getEventTypeIcon = (type: Event['type']) => {
  switch (type) {
    case 'training':
      return BookOpen;
    case 'webinar':
      return Globe;
    case 'ctf':
      return Target;
    case 'meetup':
      return Coffee;
    case 'conference':
      return Shield;
    default:
      return Calendar;
  }
};

const getDifficultyColor = (difficulty: Event['difficulty']) => {
  switch (difficulty) {
    case 'beginner':
      return 'text-green-400 border-green-400/50 bg-green-400/10';
    case 'intermediate':
      return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10';
    case 'advanced':
      return 'text-red-300 border-red-400/50 bg-red-400/10';
    default:
      return 'text-brand border-line bg-brand/10';
  }
};

const getTypeColor = (type: Event['type']) => {
  switch (type) {
    case 'training':
      return 'text-blue-300 border-blue-400/50 bg-blue-400/10';
    case 'webinar':
      return 'text-purple-300 border-purple-400/50 bg-purple-400/10';
    case 'ctf':
      return 'text-red-300 border-red-400/50 bg-red-400/10';
    case 'meetup':
      return 'text-green-400 border-green-400/50 bg-green-400/10';
    case 'conference':
      return 'text-brand border-line bg-brand/10';
    default:
      return 'text-brand border-line bg-brand/10';
  }
};

const formatDate = (date: Date, language: SiteLanguage) => {
  return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
    timeZone: 'Europe/Istanbul',
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export function EventCard({ event, language = 'en' }: EventCardProps) {
  const tr = language === 'tr';
  const TypeIcon = getEventTypeIcon(event.type);
  const isUpcoming = !event.isPast;

  // Eğitmen adını yeni speaker nesnesinden veya eski instructor string alanından güvenlice alıyoruz
  const instructorName = event.speaker?.name || event.instructor;

  return (
    <Link
      to={eventPath(event.id)}
      className={`relative block bg-black/40 border rounded-lg p-6 pt-12 backdrop-blur-sm hover:bg-black/60 transition-all duration-300 group ${isUpcoming
        ? 'border-line hover:border-control'
        : 'border-white/20 hover:border-white/40'
        }`}
      style={{ textDecoration: 'none' }}
    >
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        {/* Eğer geçmiş bir etkinlikse ve YouTube linki varsa kırmızı bir 'RECORDED' etiketi gösteriyoruz */}
        {!isUpcoming && event.youtubeUrl && (
          <div className="flex items-center gap-1 px-2 py-1 bg-red-500/20 border border-red-500/50 rounded-full">
            <Video className="w-3 h-3 text-red-300" />
            <span className="text-[10px] font-mono text-red-300 font-bold">{tr ? "KAYIT VAR" : "RECORDED"}</span>
          </div>
        )}

        {isUpcoming ? (
          <div className="px-2 py-1 bg-brand/20 border border-line rounded-full">
            <span className="text-xs font-mono text-brand">{tr ? "YAKLAŞAN" : "UPCOMING"}</span>
          </div>
        ) : (
          <div className="px-2 py-1 bg-white/10 border border-white/30 rounded-full">
            <span className="text-xs font-mono text-white/70">{tr ? "GEÇMİŞ" : "PAST"}</span>
          </div>
        )}
      </div>

      <div className="flex items-start gap-4 mb-4">
        <div className="p-3 bg-brand/10 border border-line rounded-lg">
          <TypeIcon className="w-6 h-6 text-brand" />
        </div>
        <div className="flex-1">
          <h3 lang={event.language ?? "en"} className="text-xl font-bold text-ink mb-2 group-hover:text-ink transition-colors">
            {event.title}
          </h3>
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`px-2 py-1 text-xs font-mono border rounded-full ${getTypeColor(event.type)}`}>
              {tr ? ({ training: 'Eğitim', webinar: 'Webinar', ctf: 'CTF', meetup: 'Buluşma', conference: 'Konferans' })[event.type] : event.type.toUpperCase()}
            </span>
            <span className={`px-2 py-1 text-xs font-mono border rounded-full ${getDifficultyColor(event.difficulty)}`}>
              {tr ? ({ beginner: 'Başlangıç', intermediate: 'Orta', advanced: 'İleri' })[event.difficulty] : event.difficulty.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <p lang={event.language ?? "en"} className="text-white/80 font-mono text-sm mb-4 line-clamp-3">
        {event.description}
      </p>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-ink">
          <Calendar className="w-4 h-4" />
          <span className="font-mono text-sm">{formatDate(event.date, language)}</span>
        </div>
        <div className="flex items-center gap-2 text-ink">
          <Clock className="w-4 h-4" />
          <span className="font-mono text-sm">{event.time} TRT • {event.duration}</span>
        </div>
        <div className="flex items-center gap-2 text-ink">
          <MapPin className="w-4 h-4" />
          <span className="font-mono text-sm capitalize">{event.location}</span>
        </div>
        {event.maxParticipants && (
          <div className="flex items-center gap-2 text-ink">
            <Users className="w-4 h-4" />
            <span className="font-mono text-sm">
              {event.currentParticipants || 0}/{event.maxParticipants} {tr ? "katılımcı" : "participants"}
            </span>
          </div>
        )}
        {instructorName && (
          <div className="flex items-center gap-2 text-ink">
            <Shield className="w-4 h-4" />
            <span className="font-mono text-sm">{tr ? "" : "by "}{instructorName}</span>
          </div>
        )}
      </div>

      {event.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {event.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-white/5 border border-white/20 rounded text-xs font-mono text-white/70"
            >
              #{tag}
            </span>
          ))}
          {event.tags.length > 3 && (
            <span className="px-2 py-1 bg-white/5 border border-white/20 rounded text-xs font-mono text-white/70">
              +{event.tags.length - 3} {tr ? "etiket" : "more"}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <span
          className="click-ripple interactive-hover group inline-flex items-center justify-center px-4 py-2 bg-brand/10 border border-line rounded font-mono text-sm text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all w-full sm:w-auto pointer-events-none"
        >
          {tr ? "Etkinliğe göz at" : "View event"}
          <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" />
        </span>
      </div>
    </Link>
  );
}