import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Compass,
  Heart,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  Mail,
  Menu,
  UserPlus,
  X,
} from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BrandLogo from '../common/BrandLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/properties', label: 'Explore', icon: Compass },
  { to: '/saved', label: 'Saved', icon: Heart },
  { to: '/about', label: 'About', icon: Info },
  { to: '/contact', label: 'Contact', icon: Mail },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();
  const { savedCount } = useWishlist();

  const dashboardPath = isAdmin ? '/admin' : '/user';
  const visibleNavLinks = isAuthenticated
    ? NAV_LINKS
    : NAV_LINKS.filter((item) => item.to === '/' || item.to === '/saved' || item.to === '/about');

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          aria-label="RentEase Home"
          className="whitespace-nowrap shrink-0"
        >
          <BrandLogo size="md" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {visibleNavLinks.map((item) => {
            const Icon = item.icon;
            const isSaved = item.to === '/saved';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#2563EB] dark:text-[#3B82F6] border-[#2563EB] dark:border-[#3B82F6]'
                      : 'text-[#4B5563] dark:text-[#A3A3A3] border-transparent hover:text-[#111827] dark:hover:text-white'
                  }`
                }
              >
                <Icon
                  size={14}
                  aria-hidden="true"
                  className={isSaved && savedCount > 0 ? 'fill-[#EF4444] text-[#EF4444]' : ''}
                />
                <span>{item.label}</span>
                {isSaved && savedCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                    ({savedCount})
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <ThemeToggle className="hidden md:inline-flex" />
          {isAuthenticated ? (
            <Link to={dashboardPath} className="hidden md:inline-flex btn-primary whitespace-nowrap shrink-0">
              <LayoutDashboard size={16} aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <Link to="/login" className="btn-secondary whitespace-nowrap shrink-0">
                <LogIn size={16} aria-hidden="true" />
                <span>Login</span>
              </Link>
              <Link to="/register" className="btn-primary whitespace-nowrap shrink-0">
                <UserPlus size={16} aria-hidden="true" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-black/10 dark:border-white/10 text-[#111827] dark:text-white"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden glass-surface border-t border-black/10 dark:border-white/10 px-4 py-4 space-y-2 animate-fade-in">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {visibleNavLinks.map((item) => {
              const Icon = item.icon;
              const isSaved = item.to === '/saved';
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-[#3B82F6]'
                        : 'text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon
                      size={15}
                      aria-hidden="true"
                      className={isSaved && savedCount > 0 ? 'fill-[#EF4444] text-[#EF4444]' : ''}
                    />
                    <span>{item.label}</span>
                  </span>
                  {isSaved && savedCount > 0 && (
                    <span className="font-mono text-xs tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                      {savedCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2.5">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 justify-center"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  <span>Dashboard</span>
                </Link>
                <ThemeToggle showLabel />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary justify-center"
                  >
                    <LogIn size={16} aria-hidden="true" />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary justify-center"
                  >
                    <UserPlus size={16} aria-hidden="true" />
                    <span>Sign Up</span>
                  </Link>
                </div>
                <div className="flex justify-end">
                  <ThemeToggle showLabel />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
