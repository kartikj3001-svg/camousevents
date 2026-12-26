import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Calendar, Heart, Ticket, User, Clock, MapPin, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EventCard } from '../components/EventCard';

type Tab = 'registrations' | 'favourites' | 'profile';

export function Dashboard() {
  const { user, isAuthenticated, logout } = useAuth();
  const { events, registrations, favourites, cancelRegistration, getRegistrationForEvent } = useEvents();
  const [tab, setTab] = useState<Tab>('registrations');
  const [ticketEvent, setTicketEvent] = useState<string | null>(null);

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;

  const myRegistrations = registrations.filter((r) => r.userId === user.id && r.status !== 'cancelled');
  const myEvents = myRegistrations
    .map((r) => ({ reg: r, event: events.find((e) => e.id === r.eventId) }))
    .filter((x): x is { reg: typeof x.reg; event: NonNullable<typeof x.event> } => !!x.event);

  const favouriteEvents = events.filter((e) => favourites.includes(e.id));
  const ticketRegistration = ticketEvent ? getRegistrationForEvent(ticketEvent) : null;
  const ticketEventData = events.find((e) => e.id === ticketEvent);

  const tabs = [
    { id: 'registrations' as Tab, label: 'My Events',   icon: Ticket, count: myRegistrations.length },
    { id: 'favourites'    as Tab, label: 'Favourites',  icon: Heart,  count: favourites.length },
    { id: 'profile'       as Tab, label: 'Profile',     icon: User },
  ];

  return (
    <main className="bg-ivory min-h-screen-safe overflow-x-hidden">
      {/* Header */}
      <div className="bg-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-vermilion rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0">
                <span className="font-heading font-bold text-xl sm:text-2xl text-ivory">
                  {user.name[0].toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-2xs font-mono text-ivory/35 uppercase tracking-widest mb-0.5">Student Dashboard</p>
                <h1 className="font-heading font-bold text-xl sm:text-2xl text-ivory truncate">{user.name}</h1>
                <p className="text-xs font-mono text-ivory/40 mt-0.5 truncate">{user.email}</p>
              </div>
            </div>
            <div className="flex gap-3 self-start sm:self-auto">
              <StatPill value={myRegistrations.length} label="Registered" />
              <StatPill value={favourites.length} label="Favourites" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-ivory border-b border-border sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto scrollbar-none">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-3.5 text-sm font-body font-medium border-b-2 transition-colors whitespace-nowrap',
                  tab === t.id
                    ? 'border-vermilion text-charcoal'
                    : 'border-transparent text-muted-grey hover:text-charcoal'
                )}
              >
                <t.icon size={14} />
                {t.label}
                {t.count !== undefined && (
                  <span className={clsx(
                    'text-2xs font-mono px-1.5 py-0.5 rounded-md',
                    tab === t.id ? 'bg-vermilion/10 text-vermilion' : 'bg-border text-muted-grey'
                  )}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Registrations */}
        {tab === 'registrations' && (
          myEvents.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No registrations yet"
              body="Browse events and register with one tap."
              cta="Explore events"
              to="/explore"
            />
          ) : (
            <div className="space-y-3">
              {myEvents.map(({ reg, event }) => (
                <div
                  key={reg.id}
                  className="bg-surface border border-border rounded-2xl overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row">
                    <div className="sm:w-28 h-36 sm:h-auto flex-shrink-0">
                      <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Badge label={event.category} variant={event.category} />
                          <h3 className="font-heading font-semibold text-charcoal mt-1.5 leading-snug line-clamp-2">
                            {event.title}
                          </h3>
                        </div>
                        <span className={clsx(
                          'text-2xs font-mono px-2 py-1 rounded-md flex-shrink-0',
                          reg.status === 'confirmed' ? 'bg-lime/30 text-charcoal' : 'bg-border text-muted-grey'
                        )}>
                          {reg.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-muted-grey">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={11} />
                          {format(new Date(event.date), 'EEE, MMM d, yyyy')}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={11} />
                          {format(new Date(event.date), 'h:mm a')}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin size={11} />
                          {event.location}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 mt-auto">
                        <p className="text-2xs font-mono text-muted-grey/60 truncate">{reg.ticketCode}</p>
                        <div className="flex gap-2 flex-shrink-0">
                          <Button variant="ghost" size="sm" onClick={() => setTicketEvent(event.id)}>
                            View ticket
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => cancelRegistration(reg.id)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Favourites */}
        {tab === 'favourites' && (
          favouriteEvents.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No favourites yet"
              body="Tap the heart on any event to save it here."
              cta="Explore events"
              to="/explore"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favouriteEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )
        )}

        {/* Profile */}
        {tab === 'profile' && (
          <div className="max-w-md space-y-5">
            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              {[
                { label: 'Name',       value: user.name },
                { label: 'Email',      value: user.email },
                { label: 'Role',       value: user.role },
                { label: 'Department', value: user.department ?? '—' },
                { label: 'Year',       value: user.year ? `Year ${user.year}` : '—' },
                { label: 'Member since', value: format(new Date(user.createdAt), 'MMMM yyyy') },
              ].map(({ label, value }, i, arr) => (
                <div
                  key={label}
                  className={clsx(
                    'flex items-center justify-between px-5 py-3.5',
                    i < arr.length - 1 && 'border-b border-border'
                  )}
                >
                  <span className="text-sm font-mono text-muted-grey">{label}</span>
                  <span className="text-sm font-body text-charcoal capitalize">{value}</span>
                </div>
              ))}
            </div>
            <Button variant="danger" size="md" onClick={logout}>
              Sign out
            </Button>
          </div>
        )}
      </div>

      {/* QR ticket modal */}
      {ticketEventData && (
        <Modal isOpen={!!ticketEvent} onClose={() => setTicketEvent(null)} title="Your Ticket" size="sm">
          <div className="flex flex-col items-center gap-5 py-2">
            <div className="bg-ivory p-4 rounded-xl border border-border">
              <QRCodeSVG
                value={ticketRegistration?.ticketCode ?? ticketEventData.id}
                size={176}
                fgColor="#202124"
                bgColor="#F7F5EF"
              />
            </div>
            <div className="text-center space-y-1 w-full">
              <p className="font-heading font-semibold text-charcoal">{ticketEventData.title}</p>
              <p className="text-sm font-body text-muted-grey">
                {format(new Date(ticketEventData.date), 'EEE, MMM d · h:mm a')}
              </p>
              <p className="text-sm font-body text-muted-grey">{ticketEventData.location}</p>
              <p className="text-xs font-mono text-muted-grey bg-border/50 rounded-lg px-3 py-1.5 mt-2 inline-block">
                {ticketRegistration?.ticketCode}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}

function StatPill({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-ivory/6 border border-ivory/10 rounded-xl px-4 py-3 text-center min-w-[72px]">
      <p className="font-heading font-bold text-xl text-ivory">{value}</p>
      <p className="text-2xs font-mono text-ivory/35 mt-0.5">{label}</p>
    </div>
  );
}

function EmptyState({ icon: Icon, title, body, cta, to }: {
  icon: React.ElementType; title: string; body: string; cta: string; to: string;
}) {
  return (
    <div className="text-center py-20 max-w-xs mx-auto">
      <div className="w-14 h-14 bg-border/40 rounded-full flex items-center justify-center mx-auto mb-5">
        <Icon size={22} className="text-muted-grey/40" />
      </div>
      <h3 className="font-heading font-semibold text-lg text-charcoal mb-2">{title}</h3>
      <p className="text-muted-grey font-body text-sm mb-6 leading-relaxed">{body}</p>
      <Link to={to}>
        <Button variant="primary" size="sm">
          {cta} <ArrowRight size={13} />
        </Button>
      </Link>
    </div>
  );
}
