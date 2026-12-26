import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, Shield, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '../context/AuthContext';

/* ─────────────────────────────────────────────
   Logo mark — shared between header and drawer
───────────────────────────────────────────── */
function LogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="#202124" />
      <rect x="7" y="5"    width="14" height="2"   rx="1"    fill="#FF5533" />
      <rect x="7" y="10.5" width="14" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.7" />
      <rect x="7" y="14"   width="9"  height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.45" />
      <rect x="7" y="17.5" width="11" height="1.5" rx="0.75" fill="#F7F5EF" opacity="0.45" />
      <circle cx="20.5" cy="20" r="4.5" fill="#FF5533" />
      <rect x="19.75" y="17.75" width="1.5" height="2.5" rx="0.75" fill="#F7F5EF" />
      <rect x="19.75" y="21.25" width="1.5" height="1.5" rx="0.75" fill="#F7F5EF" />
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Nav link definitions
───────────────────────────────────────────── */
const NAV_LINKS = [
  { to: '/',        label: 'Home',    end: true  },
  { to: '/explore', label: 'Explore', end: false },
];

export function Navbar() {
  const [menuOpen,     setMenuOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const userMenuRef = useRef<HTMLDivElement>(null);

  /* Close mobile drawer whenever the route changes */
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  /* Close user dropdown on outside click */
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [userMenuOpen]);

  /* Prevent body scroll while drawer is open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMenuOpen(false);
    navigate('/');
  };

  const dashboardLink = user?.role === 'admin'
    ? { to: '/admin',     label: 'Admin',     Icon: Shield          }
    : { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard };

  /* ── Active-link shared style helper ── */
  const desktopLinkCls = ({ isActive }: { isActive: boolean }) =>
    clsx(
      'relative px-3 py-1.5 rounded-md text-sm font-medium font-body',
      'transition-colors duration-150',
      isActive
        ? 'text-charcoal'
        : 'text-charcoal/55 hover:text-charcoal'
    );

  const mobileLinkCls = ({ isActive }: { isActive: boolean }) =>
    clsx(
      'flex items-center w-full px-3 py-2.5 rounded-lg text-sm font-medium font-body transition-colors',
      isActive
        ? 'bg-vermilion/8 text-vermilion'
        : 'text-charcoal hover:bg-charcoal/5'
    );

  return (
    <>
      {/* ══════════════ HEADER BAR ══════════════ */}
      <header className="sticky top-0 z-40 bg-ivory/96 backdrop-blur-md border-b border-border/70">
        {/* Single centered container — logo left · nav centre · account right */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center h-14 sm:h-16 gap-4">

            {/* ── Left: Logo ── */}
            <Link
              to="/"
              className="flex items-center gap-2 group w-fit"
              aria-label="CampusEvents home"
            >
              <span className="group-hover:scale-105 transition-transform duration-200 origin-center">
                <LogoMark />
              </span>
              <span className="font-heading font-bold text-charcoal text-[1rem] tracking-tight leading-none">
                Campus<span className="text-vermilion">Events</span>
              </span>
            </Link>

            {/* ── Centre: Nav links (desktop) ── */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkCls}>
                  {({ isActive }) => (
                    <>
                      {link.label}
                      {/* Underline indicator */}
                      {isActive && (
                        <span
                          className="absolute bottom-0 left-3 right-3 h-[2px] bg-vermilion rounded-full"
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* ── Right: Account / CTA (desktop) + Hamburger (mobile) ── */}
            <div className="flex items-center justify-end gap-2">

              {/* Desktop account */}
              {isAuthenticated && user ? (
                <div className="hidden md:block relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                    aria-label="Account menu"
                    className={clsx(
                      'flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-lg',
                      'transition-colors duration-150',
                      userMenuOpen ? 'bg-charcoal/8' : 'hover:bg-charcoal/6'
                    )}
                  >
                    {/* Avatar */}
                    <span className="w-7 h-7 rounded-full bg-charcoal flex items-center justify-center flex-shrink-0">
                      <span className="text-ivory text-xs font-heading font-semibold leading-none select-none">
                        {user.name[0].toUpperCase()}
                      </span>
                    </span>
                    <span className="text-sm font-medium font-body text-charcoal leading-none">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown
                      size={12}
                      strokeWidth={2.5}
                      className={clsx(
                        'text-muted-grey flex-shrink-0 transition-transform duration-200',
                        userMenuOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  {/* Dropdown */}
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-ivory rounded-xl border border-border shadow-modal py-1.5 animate-slide-down origin-top-right">
                      {/* Identity */}
                      <div className="px-4 py-2 mb-1">
                        <p className="text-sm font-medium text-charcoal font-body truncate">{user.name}</p>
                        <p className="text-xs text-muted-grey font-mono truncate mt-0.5">{user.email}</p>
                      </div>
                      <div className="h-px bg-border mx-3 mb-1" />
                      {/* Dashboard link */}
                      <Link
                        to={dashboardLink.to}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-body text-charcoal hover:bg-charcoal/5 transition-colors rounded-lg mx-1"
                      >
                        <dashboardLink.Icon size={13} className="text-muted-grey flex-shrink-0" />
                        {dashboardLink.label}
                      </Link>
                      {/* Sign out */}
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 w-full px-4 py-2 text-sm font-body text-red-500 hover:bg-red-50 transition-colors rounded-lg mx-1 mt-0.5"
                        style={{ width: 'calc(100% - 0.5rem)' }}
                      >
                        <LogOut size={13} className="flex-shrink-0" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="text-sm font-medium font-body text-charcoal/60 hover:text-charcoal transition-colors px-3 py-2"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    className="text-sm font-semibold font-body bg-charcoal text-ivory px-4 py-2 rounded-lg hover:bg-[#2d3033] transition-colors shadow-sm"
                  >
                    Sign up
                  </Link>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-charcoal hover:bg-charcoal/8 transition-colors"
              >
                {menuOpen ? <X size={18} strokeWidth={2} /> : <Menu size={18} strokeWidth={2} />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ══════════════ MOBILE DRAWER ══════════════ */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-30 bg-charcoal/40 backdrop-blur-[2px] md:hidden animate-fade-in"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <div
            id="mobile-menu"
            role="dialog"
            aria-label="Navigation menu"
            className={clsx(
              'fixed top-14 sm:top-16 left-0 right-0 z-30 md:hidden',
              'bg-ivory border-b border-border shadow-lg',
              'animate-slide-down'
            )}
          >
            <div className="max-w-7xl mx-auto px-4 pt-3 pb-5 space-y-0.5">

              {/* Nav links */}
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={mobileLinkCls}>
                  {link.label}
                </NavLink>
              ))}

              {/* Divider */}
              <div className="h-px bg-border my-2 mx-1" />

              {/* Account section */}
              {isAuthenticated && user ? (
                <>
                  {/* User identity */}
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <span className="w-8 h-8 rounded-full bg-charcoal flex items-center justify-center flex-shrink-0">
                      <span className="text-ivory text-xs font-heading font-semibold select-none">
                        {user.name[0].toUpperCase()}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-charcoal font-body truncate">{user.name}</p>
                      <p className="text-xs text-muted-grey font-mono truncate">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    to={dashboardLink.to}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-body text-charcoal hover:bg-charcoal/5 transition-colors"
                  >
                    <dashboardLink.Icon size={15} className="text-muted-grey flex-shrink-0" />
                    {dashboardLink.label}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-sm font-body text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} className="flex-shrink-0" />
                    Sign out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/login"
                    className="flex items-center justify-center py-2.5 rounded-lg border border-border text-sm font-medium font-body text-charcoal hover:bg-charcoal/5 transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    className="flex items-center justify-center py-2.5 rounded-lg bg-charcoal text-ivory text-sm font-semibold font-body hover:bg-[#2d3033] transition-colors"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
