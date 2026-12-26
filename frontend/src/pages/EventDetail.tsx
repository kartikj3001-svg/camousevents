import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, Clock, ArrowLeft, Share2, Heart } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { clsx } from 'clsx';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EventCard } from '../components/EventCard';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';

export function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const { events, registerForEvent, cancelRegistration, isFavourite, toggleFavourite, isRegistered, getRegistrationForEvent } = useEvents();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [showTicket, setShowTicket] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');

  const event = events.find((e) => e.id === id);

  if (!event) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center gap-4 px-4">
        <p className="font-heading text-xl text-charcoal">Event not found.</p>
        <Link to="/explore" className="text-sm font-medium text-vermilion hover:text-vermilion/80 transition-colors">
          Back to Explore
        </Link>
      </div>
    );
  }

  const related = events.filter((e) => e.id !== event.id && e.category === event.category).slice(0, 3);
  const spotsLeft = event.capacity - event.registeredCount;
  const isFull = spotsLeft <= 0;
  const fillPct = Math.min(Math.round((event.registeredCount / event.capacity) * 100), 100);
  const registration = getRegistrationForEvent(event.id);
  const registered = isRegistered(event.id);

  const handleRegister = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setRegLoading(true);
    setRegError('');
    await new Promise((r) => setTimeout(r, 400));
    const result = registerForEvent(event.id, user!.id);
    if (!result.success) setRegError(result.error ?? 'Registration failed.');
    setRegLoading(false);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: event.title, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  return (
    <main className="bg-ivory min-h-screen-safe overflow-x-hidden">
      {/* Back nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-2">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-body text-muted-grey hover:text-charcoal transition-colors"
        >
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      {/* Hero image */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden h-52 sm:h-72 md:h-96 bg-border/30">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/15 to-transparent" />

          {/* Badges */}
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            {event.featured && <Badge label="Featured" variant="featured" size="md" />}
            <Badge label={event.category} variant={event.category} size="md" />
            {event.price === 0
              ? <Badge label="Free" variant="free" size="md" />
              : <Badge label={`₹${event.price}`} variant="paid" size="md" />}
          </div>

          {isAuthenticated && (
            <button
              onClick={() => toggleFavourite(event.id)}
              className="absolute top-4 right-4 p-2 rounded-full bg-charcoal/30 backdrop-blur-sm hover:bg-charcoal/50 transition-colors"
              aria-label={isFavourite(event.id) ? 'Remove favourite' : 'Add to favourites'}
            >
              <Heart
                size={17}
                className={clsx(isFavourite(event.id) ? 'fill-vermilion text-vermilion' : 'text-ivory')}
              />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 items-start">

          {/* ── Main column ── */}
          <div className="lg:col-span-2 space-y-7 min-w-0">
            <div>
              <p className="text-xs font-mono text-muted-grey mb-1.5">
                By <span className="text-charcoal">{event.organizer}</span>
              </p>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl text-charcoal leading-tight">
                {event.title}
              </h1>
            </div>

            {/* Meta pills */}
            <div className="flex flex-wrap gap-2.5">
              {[
                { icon: Calendar, text: format(new Date(event.date), 'EEEE, MMMM d, yyyy') },
                { icon: Clock, text: `${format(new Date(event.date), 'h:mm a')} – ${format(new Date(event.endDate), 'h:mm a')}` },
                { icon: MapPin, text: `${event.location}` },
                { icon: Users, text: `${event.registeredCount} of ${event.capacity} going` },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-2 text-xs font-body text-charcoal"
                >
                  <Icon size={13} className="text-muted-grey flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            {/* About */}
            <div>
              <h2 className="font-heading font-semibold text-base text-charcoal mb-3">About</h2>
              <div className="text-sm font-body text-charcoal/75 leading-relaxed whitespace-pre-line">
                {event.longDescription}
              </div>
            </div>

            {/* Tags */}
            {event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/explore?search=${tag}`}
                    className="px-3 py-1.5 bg-surface border border-border rounded-lg text-xs font-mono text-charcoal/60
                      hover:text-charcoal hover:border-charcoal/30 transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Mobile registration card */}
            <div className="lg:hidden bg-surface border border-border rounded-2xl p-5 space-y-4">
              <RegistrationCard
                event={event}
                registration={registration}
                registered={registered}
                isFull={isFull}
                fillPct={fillPct}
                spotsLeft={spotsLeft}
                regLoading={regLoading}
                regError={regError}
                onRegister={handleRegister}
                onCancel={() => registration && cancelRegistration(registration.id)}
                onViewTicket={() => setShowTicket(true)}
                onShare={handleShare}
              />
            </div>

            {/* Related events */}
            {related.length > 0 && (
              <div>
                <h2 className="font-heading font-semibold text-base text-charcoal mb-4">More in {event.category}</h2>
                <div className="divide-y divide-border">
                  {related.map((e) => (
                    <EventCard key={e.id} event={e} variant="compact" />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Sidebar (desktop only) ── */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 bg-surface border border-border rounded-2xl p-6 space-y-5">
              <RegistrationCard
                event={event}
                registration={registration}
                registered={registered}
                isFull={isFull}
                fillPct={fillPct}
                spotsLeft={spotsLeft}
                regLoading={regLoading}
                regError={regError}
                onRegister={handleRegister}
                onCancel={() => registration && cancelRegistration(registration.id)}
                onViewTicket={() => setShowTicket(true)}
                onShare={handleShare}
              />
            </div>
          </div>
        </div>
      </div>

      {/* QR modal */}
      <Modal isOpen={showTicket} onClose={() => setShowTicket(false)} title="Your Ticket" size="sm">
        <div className="flex flex-col items-center gap-5 py-2">
          <div className="bg-ivory p-4 rounded-xl border border-border">
            <QRCodeSVG
              value={registration?.ticketCode ?? event.id}
              size={176}
              fgColor="#202124"
              bgColor="#F7F5EF"
            />
          </div>
          <div className="text-center space-y-1">
            <p className="font-heading font-semibold text-charcoal">{event.title}</p>
            <p className="text-sm font-body text-muted-grey">
              {format(new Date(event.date), 'EEE, MMM d, yyyy · h:mm a')}
            </p>
            <p className="text-sm font-body text-muted-grey">{event.location}</p>
            <p className="text-xs font-mono text-muted-grey bg-border/50 rounded-lg px-3 py-1.5 mt-2 inline-block">
              {registration?.ticketCode}
            </p>
          </div>
          <p className="text-xs font-mono text-muted-grey/60 text-center">
            Present at the venue entrance
          </p>
        </div>
      </Modal>
    </main>
  );
}

/* ── Shared registration card ── */
function RegistrationCard({
  event, registration, registered, isFull, fillPct, spotsLeft,
  regLoading, regError, onRegister, onCancel, onViewTicket, onShare,
}: {
  event: ReturnType<typeof Array.prototype.find> & any;
  registration: any;
  registered: boolean;
  isFull: boolean;
  fillPct: number;
  spotsLeft: number;
  regLoading: boolean;
  regError: string;
  onRegister: () => void;
  onCancel: () => void;
  onViewTicket: () => void;
  onShare: () => void;
}) {
  return (
    <>
      <div>
        <p className="font-heading font-bold text-2xl text-charcoal">
          {event.price === 0 ? 'Free' : `₹${event.price}`}
        </p>
        <p className="text-xs font-mono text-muted-grey mt-0.5">
          {formatDistanceToNow(new Date(event.date), { addSuffix: true })}
        </p>
      </div>

      <div>
        <div className="flex justify-between text-xs font-mono text-muted-grey mb-1.5">
          <span>{event.registeredCount} going</span>
          <span>{Math.max(0, spotsLeft)} spots left</span>
        </div>
        <div className="h-[3px] bg-border rounded-full overflow-hidden">
          <div
            className={clsx(
              'h-full rounded-full transition-all',
              isFull ? 'bg-muted-grey/40' : fillPct > 80 ? 'bg-vermilion' : 'bg-lime/80'
            )}
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {regError && (
        <p className="text-xs text-red-500 font-body bg-red-50 rounded-lg px-3 py-2.5">{regError}</p>
      )}

      {registered ? (
        <div className="space-y-2.5">
          <div className="bg-lime/20 border border-lime/50 rounded-lg px-4 py-3 text-center">
            <p className="text-sm font-heading font-semibold text-charcoal">You're registered</p>
            <p className="text-xs font-mono text-muted-grey mt-0.5">{registration?.ticketCode}</p>
          </div>
          <Button variant="ghost" size="md" fullWidth onClick={onViewTicket}>
            View QR ticket
          </Button>
          <Button variant="danger" size="md" fullWidth onClick={onCancel}>
            Cancel registration
          </Button>
        </div>
      ) : (
        <Button variant="primary" size="lg" fullWidth disabled={isFull} loading={regLoading} onClick={onRegister}>
          {isFull ? 'Event full' : 'Register now'}
        </Button>
      )}

      <button
        onClick={onShare}
        className="flex items-center justify-center gap-2 w-full text-xs font-body text-muted-grey hover:text-charcoal transition-colors pt-1"
      >
        <Share2 size={12} /> Share this event
      </button>

      <div className="border-t border-border pt-4 space-y-2.5">
        {[
          { label: 'Date',      value: format(new Date(event.date), 'MMM d, yyyy') },
          { label: 'Time',      value: `${format(new Date(event.date), 'h:mm a')} – ${format(new Date(event.endDate), 'h:mm a')}` },
          { label: 'Venue',     value: event.location },
          { label: 'Building',  value: event.building },
          { label: 'Organiser', value: event.organizer },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <span className="text-xs font-mono text-muted-grey flex-shrink-0">{label}</span>
            <span className="text-xs font-body text-charcoal text-right">{value}</span>
          </div>
        ))}
      </div>
    </>
  );
}
