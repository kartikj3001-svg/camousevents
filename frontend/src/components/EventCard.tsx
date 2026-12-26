import { Link } from 'react-router-dom';
import { Calendar, MapPin, Heart } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { Event } from '../types';
import { Badge } from './ui/Badge';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';

interface EventCardProps {
  event: Event;
  variant?: 'default' | 'featured' | 'compact';
  animationDelay?: number;
}

export function EventCard({ event, variant = 'default', animationDelay = 0 }: EventCardProps) {
  const { isFavourite, toggleFavourite, isRegistered } = useEvents();
  const { isAuthenticated } = useAuth();
  const spotsLeft = event.capacity - event.registeredCount;
  const isFull = spotsLeft <= 0;
  const fillPct = Math.min(Math.round((event.registeredCount / event.capacity) * 100), 100);
  const isAlmostFull = !isFull && spotsLeft <= 10;

  const handleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) toggleFavourite(event.id);
  };

  const delayClass = [
    '', 'animate-stagger-1','animate-stagger-2','animate-stagger-3',
    'animate-stagger-4','animate-stagger-5','animate-stagger-6',
  ][Math.min(animationDelay, 6)];

  /* ── Compact variant ── */
  if (variant === 'compact') {
    return (
      <Link
        to={`/events/${event.id}`}
        className="flex gap-3.5 py-3 group transition-colors rounded-xl px-2 -mx-2 hover:bg-border/40"
      >
        <img
          src={event.imageUrl}
          alt={event.title}
          className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
          loading="lazy"
        />
        <div className="min-w-0 flex flex-col justify-center gap-0.5">
          <Badge label={event.category} variant={event.category} size="sm" />
          <h4 className="text-sm font-heading font-semibold text-charcoal line-clamp-1 group-hover:text-vermilion transition-colors mt-0.5">
            {event.title}
          </h4>
          <p className="text-2xs font-mono text-muted-grey">
            {format(new Date(event.date), 'MMM d, yyyy')}
          </p>
        </div>
      </Link>
    );
  }

  /* ── Featured variant ── */
  if (variant === 'featured') {
    return (
      <Link
        to={`/events/${event.id}`}
        className={clsx(
          'relative group overflow-hidden rounded-2xl bg-charcoal block',
          'h-[360px] sm:h-[420px]',
          delayClass
        )}
      >
        <img
          src={event.imageUrl}
          alt={event.title}
          className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:opacity-65 group-hover:scale-[1.03] transition-all duration-500 ease-expo-out"
          loading="lazy"
        />
        {/* gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />

        {/* fav button */}
        {isAuthenticated && (
          <button
            onClick={handleFav}
            className="absolute top-4 right-4 p-2 rounded-full bg-charcoal/30 backdrop-blur-sm hover:bg-charcoal/50 transition-colors z-10"
            aria-label={isFavourite(event.id) ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Heart
              size={15}
              className={clsx(isFavourite(event.id) ? 'fill-vermilion text-vermilion' : 'text-ivory/80')}
            />
          </button>
        )}

        {/* content */}
        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
          <div className="flex items-center gap-2 mb-2.5">
            {event.featured && <Badge label="Featured" variant="featured" size="sm" />}
            <Badge label={event.category} variant={event.category} size="sm" />
            {event.price === 0 && <Badge label="Free" variant="free" size="sm" />}
          </div>
          <h2 className="font-heading font-bold text-xl sm:text-2xl text-ivory leading-tight mb-1.5">
            {event.title}
          </h2>
          <p className="text-sm text-ivory/60 font-body line-clamp-2 mb-4 hidden sm:block">
            {event.description}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs font-mono text-ivory/50">
            <span className="flex items-center gap-1.5">
              <Calendar size={11} />
              {format(new Date(event.date), 'MMM d, yyyy')}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={11} />
              {event.location}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  /* ── Default card ── */
  return (
    <Link
      to={`/events/${event.id}`}
      className={clsx(
        'group flex flex-col bg-ivory rounded-2xl overflow-hidden',
        'border border-border shadow-card',
        'hover:shadow-card-hover hover:-translate-y-0.5',
        'transition-all duration-300 ease-expo-out',
        delayClass
      )}
    >
      {/* Image */}
      <div className="relative overflow-hidden h-44 sm:h-48 bg-border/30">
        <img
          src={event.imageUrl}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-expo-out"
          loading="lazy"
        />
        {/* overlays */}
        {isRegistered(event.id) && (
          <div className="absolute top-3 left-3 bg-lime text-charcoal text-2xs font-mono font-semibold px-2 py-0.5 rounded-md">
            Registered
          </div>
        )}
        {isAuthenticated && (
          <button
            onClick={handleFav}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-ivory/80 backdrop-blur-sm hover:bg-ivory transition-colors"
            aria-label={isFavourite(event.id) ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Heart
              size={13}
              className={clsx(isFavourite(event.id) ? 'fill-vermilion text-vermilion' : 'text-muted-grey')}
            />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-2 mb-2.5">
          <Badge label={event.category} variant={event.category} />
          {event.price === 0 && <Badge label="Free" variant="free" />}
          {isFull && <Badge label="Full" variant="full" />}
          {isAlmostFull && (
            <span className="text-2xs font-mono text-vermilion ml-auto">{spotsLeft} left</span>
          )}
        </div>

        <h3 className="font-heading font-semibold text-charcoal text-[0.95rem] leading-snug line-clamp-2 group-hover:text-vermilion transition-colors mb-1.5">
          {event.title}
        </h3>

        <p className="text-xs text-muted-grey font-body line-clamp-2 mb-3 leading-relaxed">
          {event.description}
        </p>

        <div className="mt-auto space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-mono text-muted-grey">
            <Calendar size={11} className="flex-shrink-0 text-muted-grey/60" />
            <span>{format(new Date(event.date), 'EEE, MMM d · h:mm a')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono text-muted-grey">
            <MapPin size={11} className="flex-shrink-0 text-muted-grey/60" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="mt-3.5">
          <div className="h-[3px] bg-border rounded-full overflow-hidden">
            <div
              className={clsx(
                'h-full rounded-full transition-all duration-300',
                isFull ? 'bg-muted-grey/40' : fillPct > 80 ? 'bg-vermilion' : 'bg-lime/80'
              )}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-2xs font-mono text-muted-grey/60">{event.registeredCount} going</span>
            <span className="text-2xs font-mono text-muted-grey/60">{event.capacity} capacity</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
