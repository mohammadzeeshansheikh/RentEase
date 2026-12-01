import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  FolderKanban,
  Heart,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle.jsx';
import BrandLogo from '../common/BrandLogo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/properties', label: 'Properties', icon: Building2 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/requests', label: 'Rental Requests', icon: ClipboardList },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
];

const USER_NAV = [
  { to: '/user', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/user/requests', label: 'Rental Requests', icon: ClipboardList },
  { to: '/user/favorites', label: 'Saved', icon: Heart },
  { to: '/user/history', label: 'Booking History', icon: History },
  { to: '/user/profile', label: 'Profile Settings', icon: User },
];

export default function DashboardLayout({ role = 'USER' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { savedCount } = useWishlist();
  const navigate = useNavigate();

  const navItems = role === 'ADMIN' ? ADMIN_NAV : USER_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] dark:bg-black text-[#111827] dark:text-white">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 glass-surface border-r border-black/10 dark:border-white/10 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <Link to="/" aria-label="RentEase Home" className="whitespace-nowrap">
              <BrandLogo size="md" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-2 rounded-lg text-[#4B5563] dark:text-[#A3A3A3]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="pb-4 border-b border-black/10 dark:border-white/10">
            <p className="text-xs font-medium text-[#6B7280] dark:text-[#737373]">
              {role === 'ADMIN' ? 'Administrator Workspace' : 'Tenant Workspace'}
            </p>
            <p className="text-sm font-semibold text-[#111827] dark:text-white truncate mt-0.5">
              {user?.name || (role === 'ADMIN' ? 'Admin Account' : 'Resident Account')}
            </p>
          </div>

          <nav className="space-y-1" aria-label="Dashboard navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#4B5563] dark:text-[#A3A3A3] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#111827] dark:hover:text-white'
                    }`
                  }
                >
                  <Icon size={17} className="shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.to === '/user/favorites' && savedCount > 0 && (
                    <span className="font-mono text-xs tabular-nums opacity-85">
                      {savedCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-6 border-t border-black/10 dark:border-white/10 space-y-2">
          <Link
            to="/properties"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4B5563] dark:text-[#A3A3A3] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#111827] dark:hover:text-white"
          >
            <Home size={17} />
            <span>Browse Listings</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4B5563] dark:text-[#A3A3A3] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#EF4444] hover:bg-red-500/10 cursor-pointer"
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 glass-nav h-16 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-black/10 dark:border-white/10"
            >
              <Menu size={18} />
            </button>
            <span className="text-sm font-medium text-[#4B5563] dark:text-[#A3A3A3] truncate">
              {role === 'ADMIN' ? 'Admin Console' : 'My RentEase'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Link to="/" className="btn-secondary whitespace-nowrap shrink-0">
              Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
