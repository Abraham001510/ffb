import { useState } from 'react';
import { Bell, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { path, navigate } = useRouter();
  const { firebaseUser, profile, isAdmin, unreadCount } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isSignedIn = Boolean(firebaseUser?.emailVerified);

  const primaryLinks = [
    { label: 'Find a Tutor', href: '/find-tutor' },
    { label: 'Resources', href: '/resources' },
    { label: 'CBT Practice', href: '/cbt' },
    { label: 'Mentorship', href: '/mentorship' },
    { label: 'About Us', href: '/about' },
  ];

  const allMobileLinks = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'How It Works', href: '/how-it-works' },
    { label: 'Find a Tutor', href: '/find-tutor' },
    { label: 'Learning Resources', href: '/resources' },
    { label: 'CBT Practice', href: '/cbt' },
    { label: 'Mentorship', href: '/mentorship' },
    { label: 'Community', href: '/community' },
    { label: 'Become a Tutor', href: '/become-tutor' },
    { label: 'Become a Mentor', href: '/become-mentor' },
    { label: 'Contact Us', href: '/contact' },
  ];

  const handleNav = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  const dashboardHref = isAdmin
    ? '/admin'
    : profile?.role === 'tutor' || profile?.role === 'mentor'
    ? '/tutor-dashboard'
    : '/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F3A] rounded-lg"
          aria-label="Foyinshola Future Builders Home"
        >
          <BrandLogo variant="navbar" />
        </button>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {primaryLinks.map((item) => {
            const active = path === item.href;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNav(item.href)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'border-[#C69214] text-[#0B1F3A] font-semibold'
                    : 'border-transparent hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => handleNav(dashboardHref)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#13325C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isAdmin ? 'Admin Console' : 'Dashboard'}</span>
              {unreadCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-[#E5B84B]">
                  <Bell className="w-3.5 h-3.5" />
                  {unreadCount}
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('/login')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#13325C] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-[#0B1F3A] hover:bg-slate-50"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-1">
            {allMobileLinks.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNav(item.href)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  path === item.href
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col gap-2">
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => handleNav(dashboardHref)}
                className="w-full py-2.5 px-4 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                {isAdmin ? 'Open Admin Console' : 'Open My Dashboard'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('/signup')}
                  className="w-full py-2.5 px-4 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                >
                  Create Student Account
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/login')}
                  className="w-full py-2.5 px-4 border border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-lg"
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
