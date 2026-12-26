import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { sampleEvents, categories } from '../data/events';
import { EventCard } from '../components/EventCard';
import { Button } from '../components/ui/Button';
import { format, isFuture } from 'date-fns';

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */

/** Returns a season label derived from the nearest upcoming event date,
 *  falling back to "Sample data" so users always know the state. */
function getSeasonLabel(events: typeof sampleEvents): string {
  const upcoming = events
    .filter((e) => isFuture(new Date(e.date)))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (upcoming.length === 0) return 'Sample data';

  const next = new Date(upcoming[0].date);
  const month = next.getMonth(); // 0-indexed
  const year  = next.getFullYear();

  if (month >= 0 && month <= 2)  return `Spring ${year}`;
  if (month >= 3 && month <= 5)  return `Summer ${year}`;
  if (month >= 6 && month <= 8)  return `Autumn ${year}`;
  return `Winter ${year}`;
}

/** Nearest featured event that has a future date, used for the hero photo. */
function getHeroEvent(events: typeof sampleEvents) {
  return (
    events.find((e) => e.featured && isFuture(new Date(e.date))) ??
    events.find((e) => e.featured) ??
    events[0]
  );
}

/* ─────────────────────────────────────────────
   Section heading component
───────────────────────────────────────────── */
function SectionHead({
  eyebrow,
  title,
  linkTo,
  linkLabel = 'See all',
}: {
  eyebrow: string;
  title: string;
  linkTo?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-7">
      <div>
        <p className="text-2xs font-mono text-muted-grey uppercase tracking-widest mb-1.5">{eyebrow}</p>
        <h2 className="font-heading font-bold text-2xl sm:text-[1.75rem] text-charcoal leading-tight">{title}</h2>
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-charcoal/55 hover:text-charcoal transition-colors whitespace-nowrap flex-shrink-0"
        >
          {linkLabel} <ArrowRight size={13} strokeWidth={2} />
        </Link>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main page
───────────────────────────────────────────── */
export function Home() {
  const featured   = sampleEvents.filter((e) => e.featured);
  const upcoming   = sampleEvents.filter((e) => !e.featured).slice(0, 6);
  const heroEvent  = getHeroEvent(sampleEvents);
  const seasonLabel = getSeasonLabel(sampleEvents);

  /* Aggregate stats from sample data */
  const totalRegistrations = sampleEvents.reduce((s, e) => s + e.registeredCount, 0);
  const isSampleData = true; // flip to false when wired to a live database

  const stats = [
    { value: `${sampleEvents.length}`,                           label: 'Events listed'   },
    { value: totalRegistrations.toLocaleString('en-IN') + '+',  label: 'Registrations'    },
    { value: `${categories.length - 1}`,                        label: 'Categories'       },
    { value: 'Free',                                             label: 'To browse'        },
  ];

  return (
    <main className="bg-ivory min-h-screen-safe overflow-x-hidden">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="bg-charcoal relative overflow-hidden">
        {/* Top vermilion rule */}
        <div className="absolute top-0 inset-x-0 h-[2px] bg-vermilion z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-10 xl:gap-16 items-center
                          min-h-[480px] sm:min-h-[520px] lg:min-h-[600px]
                          py-14 sm:py-16 lg:py-0">

            {/* ── Left: copy ── */}
            <div className="animate-fade-up lg:py-20 xl:py-24 order-1">
              {/* Season label */}
              <p className="inline-flex items-center gap-2 text-2xs font-mono text-vermilion uppercase tracking-widest mb-5">
                <span className="w-4 h-[2px] bg-vermilion rounded-full" />
                {seasonLabel} — Events are live
                {isSampleData && (
                  <span className="normal-case text-ivory/30 ml-1">(sample)</span>
                )}
              </p>

              <h1 className="font-heading font-bold leading-[1.06] tracking-tight text-ivory
                             text-[2.4rem] sm:text-5xl lg:text-[3.2rem] xl:text-[3.6rem]
                             mb-5 sm:mb-6 max-w-[14ch]">
                Your campus,{' '}
                <span className="text-vermilion">your calendar.</span>
              </h1>

              <p className="text-[0.95rem] sm:text-base text-ivory/50 font-body leading-[1.75] mb-8
                            max-w-[42ch]">
                Discover tech fests, cultural nights, workshops and career fairs.
                Register in seconds and carry your QR&nbsp;ticket everywhere.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3">
                <Link to="/explore">
                  <Button size="lg" variant="primary">
                    Explore events <ArrowRight size={15} strokeWidth={2.5} />
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button
                    size="lg"
                    variant="ghost"
                    className="border-ivory/18 text-ivory/70 hover:bg-ivory/8 hover:text-ivory hover:border-ivory/30"
                  >
                    Create account
                  </Button>
                </Link>
              </div>

              {/* Stats row */}
              <div className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 max-w-sm sm:max-w-none">
                {stats.map(({ value, label }, i) => (
                  <div
                    key={label}
                    className={`animate-stagger-${Math.min(i + 1, 6)} pl-3 border-l border-ivory/15`}
                  >
                    <p className="font-heading font-bold text-xl text-ivory leading-none">{value}</p>
                    <p className="text-2xs font-mono text-ivory/35 mt-1 leading-tight">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right: featured event photo ── */}
            <div className="relative order-2 lg:order-2
                            /* mobile: full-bleed image below copy */
                            -mx-4 sm:-mx-6 mt-8
                            /* tablet+: contained card */
                            md:mx-0 md:mt-0
                            /* desktop: fills right column height */
                            lg:absolute lg:inset-y-0 lg:right-0
                            lg:w-[calc(50%_-_1.25rem)] xl:w-[calc(50%_-_2rem)]
                            lg:mx-0 lg:mt-0">

              {/* Mobile / tablet: fixed-height photo box */}
              <div className="relative h-56 sm:h-72 md:h-80 overflow-hidden
                              lg:h-full lg:rounded-none
                              md:mx-6 md:rounded-2xl">
                <img
                  src={heroEvent.imageUrl}
                  alt={heroEvent.title}
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                  fetchPriority="high"
                />
                {/* Gradient scrim — fades into charcoal background */}
                <div className="absolute inset-0 bg-gradient-to-t
                                from-charcoal/80 via-charcoal/20 to-transparent
                                lg:bg-gradient-to-r
                                lg:from-charcoal lg:via-charcoal/30 lg:to-transparent" />

                {/* Event info pill */}
                <div className="absolute bottom-4 left-4 right-4
                                md:bottom-6 md:left-6 md:right-6">
                  <Link
                    to={`/events/${heroEvent.id}`}
                    className="group inline-flex flex-col gap-1
                               bg-ivory/10 backdrop-blur-sm border border-ivory/15
                               rounded-xl px-4 py-3 hover:bg-ivory/15 transition-colors
                               max-w-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xs font-mono text-vermilion uppercase tracking-wider">
                        {heroEvent.category}
                      </span>
                      <span className="text-2xs font-mono text-ivory/40">
                        {format(new Date(heroEvent.date), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <span className="text-sm sm:text-base font-heading font-semibold text-ivory
                                     line-clamp-1 group-hover:text-ivory/90 transition-colors">
                      {heroEvent.title}
                    </span>
                    <span className="flex items-center gap-1 text-2xs font-mono text-ivory/40
                                     group-hover:text-ivory/60 transition-colors mt-0.5">
                      View event <ArrowUpRight size={10} />
                    </span>
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CATEGORY STRIP
      ══════════════════════════════════════ */}
      <section className="bg-ivory border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={cat.name === 'All' ? '/explore' : `/explore?category=${cat.name}`}
                className="flex-shrink-0 px-3.5 py-1.5 rounded-lg border border-border
                           text-sm font-body font-medium text-charcoal/60
                           hover:text-charcoal hover:border-charcoal/25 hover:bg-charcoal/4
                           transition-all duration-150"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURED EVENTS
      ══════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <SectionHead
          eyebrow="Don't miss"
          title="Featured Events"
          linkTo="/explore"
          linkLabel="View all"
        />

        {/* Two large featured cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {featured.slice(0, 2).map((event, i) => (
            <EventCard key={event.id} event={event} variant="featured" animationDelay={i + 1} />
          ))}
        </div>

        {/* Additional featured as standard cards */}
        {featured.length > 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
            {featured.slice(2).map((event, i) => (
              <EventCard key={event.id} event={event} animationDelay={i + 1} />
            ))}
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════
          UPCOMING EVENTS
      ══════════════════════════════════════ */}
      <section className="bg-surface border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <SectionHead
            eyebrow="On the horizon"
            title="Upcoming Events"
            linkTo="/explore"
            linkLabel="See all"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {upcoming.map((event, i) => (
              <EventCard key={event.id} event={event} animationDelay={i + 1} />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/explore">
              <Button variant="ghost" size="md">
                Browse all events <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="relative overflow-hidden rounded-2xl bg-charcoal
                        px-7 py-12 sm:px-12 sm:py-14">
          {/* Decorative shapes — pointer-events-none so they don't block clicks */}
          <div className="absolute -right-16 -top-16 w-72 h-72
                          bg-vermilion/8 rounded-full pointer-events-none" />
          <div className="absolute right-20 -bottom-10 w-48 h-48
                          bg-vermilion/5 rounded-full pointer-events-none" />

          <div className="relative max-w-xl">
            <p className="text-2xs font-mono text-vermilion uppercase tracking-widest mb-4">Free forever</p>
            <h2 className="font-heading font-bold text-3xl sm:text-[2.2rem] text-ivory
                           leading-[1.15] tracking-tight mb-4">
              Never miss an event again.
            </h2>
            <p className="text-ivory/48 font-body text-base leading-[1.75] mb-7 max-w-[42ch]">
              Create a free account to register for events, save your favourites
              and carry your QR tickets everywhere.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup">
                <Button size="lg" className="bg-vermilion text-ivory hover:bg-[#e84a2b] shadow-sm">
                  Get started free
                </Button>
              </Link>
              <Link to="/explore">
                <Button
                  size="lg"
                  variant="ghost"
                  className="border-ivory/15 text-ivory/65 hover:bg-ivory/8 hover:text-ivory hover:border-ivory/25"
                >
                  Browse events
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
