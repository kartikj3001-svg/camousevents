import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useEvents } from '../context/EventContext';
import { EventCard } from '../components/EventCard';
import { categories } from '../data/events';
import { FilterState, EventCategory } from '../types';

const defaultFilters: FilterState = {
  search: '',
  category: 'All',
  date: 'any',
  price: 'any',
  sort: 'date-asc',
};

export function Explore() {
  const { events } = useEvents();
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterState>({
    ...defaultFilters,
    category: (searchParams.get('category') as EventCategory) || 'All',
    search: searchParams.get('search') || '',
  });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const setFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const filtered = useMemo(() => {
    let result = [...events];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q)) ||
          e.organizer.toLowerCase().includes(q)
      );
    }
    if (filters.category !== 'All') result = result.filter((e) => e.category === filters.category);
    if (filters.price === 'free') result = result.filter((e) => e.price === 0);
    if (filters.price === 'paid') result = result.filter((e) => e.price > 0);

    const now = new Date();
    if (filters.date === 'today') {
      result = result.filter((e) => new Date(e.date).toDateString() === now.toDateString());
    } else if (filters.date === 'this-week') {
      const weekEnd = new Date(now);
      weekEnd.setDate(now.getDate() + 7);
      result = result.filter((e) => { const d = new Date(e.date); return d >= now && d <= weekEnd; });
    } else if (filters.date === 'this-month') {
      result = result.filter(
        (e) => new Date(e.date).getMonth() === now.getMonth() &&
               new Date(e.date).getFullYear() === now.getFullYear()
      );
    }

    result.sort((a, b) => {
      if (filters.sort === 'date-asc')  return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (filters.sort === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (filters.sort === 'popular')   return b.registeredCount - a.registeredCount;
      if (filters.sort === 'name')      return a.title.localeCompare(b.title);
      return 0;
    });
    return result;
  }, [events, filters]);

  const hasActiveFilters =
    filters.category !== 'All' || filters.date !== 'any' ||
    filters.price !== 'any' || filters.search !== '';

  const activeCount = [
    filters.category !== 'All',
    filters.date !== 'any',
    filters.price !== 'any',
  ].filter(Boolean).length;

  return (
    <main className="bg-ivory min-h-screen-safe overflow-x-hidden">
      {/* Sticky filter bar */}
      <div className="bg-ivory border-b border-border sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex gap-2">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-grey pointer-events-none" />
              <input
                type="text"
                placeholder="Search events, tags, organisers…"
                value={filters.search}
                onChange={(e) => setFilter('search', e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-border bg-surface text-sm font-body text-charcoal
                  placeholder:text-muted-grey/50 focus:outline-none focus:border-charcoal/40 focus:ring-1 focus:ring-charcoal/10
                  transition-colors min-h-[42px]"
              />
              {filters.search && (
                <button
                  onClick={() => setFilter('search', '')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-muted-grey hover:text-charcoal transition-colors"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Filter button */}
            <button
              onClick={() => setFiltersOpen((v) => !v)}
              className={clsx(
                'flex items-center gap-2 px-3.5 py-2.5 rounded-lg border text-sm font-body font-medium transition-colors whitespace-nowrap min-h-[42px]',
                filtersOpen || hasActiveFilters
                  ? 'bg-charcoal text-ivory border-charcoal'
                  : 'bg-surface border-border text-charcoal hover:border-charcoal/30'
              )}
            >
              <SlidersHorizontal size={14} />
              <span className="hidden sm:inline">Filters</span>
              {activeCount > 0 && (
                <span className="bg-vermilion text-ivory text-2xs font-mono rounded-full w-4 h-4 flex items-center justify-center leading-none">
                  {activeCount}
                </span>
              )}
            </button>

            {/* Sort */}
            <select
              value={filters.sort}
              onChange={(e) => setFilter('sort', e.target.value as FilterState['sort'])}
              className="hidden sm:block px-3 py-2.5 rounded-lg border border-border bg-surface text-sm font-body text-charcoal
                focus:outline-none focus:border-charcoal/40 transition-colors min-h-[42px]"
            >
              <option value="date-asc">Soonest</option>
              <option value="date-desc">Latest</option>
              <option value="popular">Popular</option>
              <option value="name">A – Z</option>
            </select>
          </div>

          {/* Expanded filters */}
          {filtersOpen && (
            <div className="mt-3 pt-3 border-t border-border animate-slide-down">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-2xs font-mono text-muted-grey uppercase tracking-wider self-center mr-1">Category</span>
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => setFilter('category', cat.name as EventCategory | 'All')}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors whitespace-nowrap',
                      filters.category === cat.name
                        ? 'bg-charcoal text-ivory border-charcoal'
                        : 'bg-surface border-border text-charcoal hover:border-charcoal/30'
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xs font-mono text-muted-grey uppercase tracking-wider">Date</span>
                  {(['any', 'today', 'this-week', 'this-month'] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setFilter('date', d)}
                      className={clsx(
                        'px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors capitalize',
                        filters.date === d
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-surface border-border text-charcoal hover:border-charcoal/30'
                      )}
                    >
                      {d.replace('-', ' ')}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-2xs font-mono text-muted-grey uppercase tracking-wider">Price</span>
                  {(['any', 'free', 'paid'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setFilter('price', p)}
                      className={clsx(
                        'px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors capitalize',
                        filters.price === p
                          ? 'bg-charcoal text-ivory border-charcoal'
                          : 'bg-surface border-border text-charcoal hover:border-charcoal/30'
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={() => setFilters(defaultFilters)}
                    className="ml-auto text-xs font-mono text-vermilion hover:text-vermilion/80 transition-colors flex items-center gap-1"
                  >
                    <X size={11} /> Clear all
                  </button>
                )}
              </div>

              {/* Mobile sort */}
              <div className="sm:hidden mt-3 flex items-center gap-2">
                <span className="text-2xs font-mono text-muted-grey uppercase tracking-wider">Sort</span>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilter('sort', e.target.value as FilterState['sort'])}
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-surface text-sm font-body text-charcoal focus:outline-none"
                >
                  <option value="date-asc">Soonest first</option>
                  <option value="date-desc">Latest first</option>
                  <option value="popular">Most popular</option>
                  <option value="name">Name A – Z</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-xs font-mono text-muted-grey mb-6">
          {filtered.length} event{filtered.length !== 1 ? 's' : ''}
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-24 max-w-sm mx-auto">
            <div className="w-14 h-14 bg-border/50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Search size={22} className="text-muted-grey/50" />
            </div>
            <h3 className="font-heading font-semibold text-lg text-charcoal mb-2">No events found</h3>
            <p className="text-muted-grey font-body text-sm mb-6 leading-relaxed">
              Try different keywords or adjust your filters.
            </p>
            <button
              onClick={() => setFilters(defaultFilters)}
              className="text-sm font-medium text-vermilion hover:text-vermilion/80 transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((event, i) => (
              <EventCard key={event.id} event={event} animationDelay={i % 6} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
