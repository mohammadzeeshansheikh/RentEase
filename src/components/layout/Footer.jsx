import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import BrandLogo from '../common/BrandLogo.jsx';

export default function Footer() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <footer className="border-t border-black/10 dark:border-white/10 bg-white/60 dark:bg-[#050505] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-black/10 dark:border-white/10">
          <div className="space-y-3">
            <Link to="/" aria-label="RentEase Home" className="inline-flex">
              <BrandLogo size="sm" />
            </Link>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
              Find Your Space. Make It Home. Verified rental residences across major Indian cities.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[#111827] dark:text-white">Platform</p>
            <ul className="space-y-2 text-[#4B5563] dark:text-[#A3A3A3]">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to="/properties" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      Explore Properties
                    </Link>
                  </li>
                  <li>
                    <Link to="/saved" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      Saved Properties
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      Contact Us
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/saved" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      Saved Properties
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-[#2563EB] dark:hover:text-[#3B82F6]">
                      Sign Up to Explore
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[#111827] dark:text-white">Popular Cities</p>
            <p className="text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
              Mumbai · Pune · Bengaluru · Hyderabad · Delhi · Gurugram · Noida · Nagpur
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="font-semibold text-[#111827] dark:text-white">Appearance</p>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-secondary w-full sm:w-auto"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280] dark:text-[#737373]">
          <p>© {new Date().getFullYear()} RentEase India. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                to={isAdmin ? '/admin' : '/user'}
                className="hover:text-[#111827] dark:hover:text-white"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="hover:text-[#111827] dark:hover:text-white">
                  Login
                </Link>
                <Link to="/register" className="hover:text-[#111827] dark:hover:text-white">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
