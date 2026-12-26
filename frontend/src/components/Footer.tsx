import { Link } from 'react-router-dom';

const links = [
  {
    heading: 'Navigate',
    items: [
      { label: 'Home', to: '/' },
      { label: 'Explore Events', to: '/explore' },
      { label: 'Dashboard', to: '/dashboard' },
    ],
  },
  {
    heading: 'Categories',
    items: [
      { label: 'Tech & Innovation', to: '/explore?category=Tech' },
      { label: 'Cultural', to: '/explore?category=Cultural' },
      { label: 'Sports', to: '/explore?category=Sports' },
      { label: 'Workshops', to: '/explore?category=Workshop' },
      { label: 'Career', to: '/explore?category=Career' },
    ],
  },
  {
    heading: 'Account',
    items: [
      { label: 'Sign Up', to: '/signup' },
      { label: 'Sign In', to: '/login' },
      { label: 'My Tickets', to: '/dashboard' },
      { label: 'Favourites', to: '/dashboard' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-charcoal text-ivory mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 group mb-4">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="28" height="28" rx="7" fill="#FF5533"/>
                <rect x="7" y="5" width="14" height="2" rx="1" fill="#F7F5EF"/>
                <rect x="7" y="10.5" width="14" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.7"/>
                <rect x="7" y="14" width="9" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.5"/>
                <rect x="7" y="17.5" width="11" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.5"/>
              </svg>
              <span className="font-heading font-bold text-ivory text-[1.05rem] tracking-tight">
                CampusEvents
              </span>
            </Link>
            <p className="text-sm text-ivory/50 font-body leading-relaxed max-w-xs">
              The official event platform for university students. Discover, register and attend events that shape campus life.
            </p>
          </div>

          {/* Nav columns */}
          {links.map((col) => (
            <div key={col.heading}>
              <p className="text-2xs font-mono uppercase tracking-widest text-ivory/30 mb-4">
                {col.heading}
              </p>
              <ul className="space-y-2.5">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-sm font-body text-ivory/55 hover:text-ivory/90 transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-ivory/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="text-xs font-mono text-ivory/30">
            © {new Date().getFullYear()} CampusEvents. All rights reserved.
          </p>
          <p className="text-xs font-mono text-ivory/25">
            React · TypeScript · Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
