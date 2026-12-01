import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, LayoutGrid, List, Search, Trash2 } from 'lucide-react';
import PropertyCard from '../../components/property/PropertyCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { propertyService } from '../../services/propertyService.js';
import { formatINR } from '../../utils/formatters.js';

export default function SavedPropertiesPage() {
  const { isAuthenticated } = useAuth();
  const { savedIds, savedCount, removeFromWishlist, clearWishlist } = useWishlist();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    propertyService
      .getAllProperties()
      .then((data) => {
        if (active) setProperties(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load saved properties.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const savedProperties = useMemo(() => {
    if (savedIds.length === 0 || properties.length === 0) return [];
    const map = new Map(properties.map((item) => [String(item.id), item]));
    return savedIds.map((id) => map.get(String(id))).filter(Boolean);
  }, [properties, savedIds]);

  const filteredSaved = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return savedProperties;
    return savedProperties.filter((property) => {
      const haystack =
        `${property.title} ${property.city} ${property.locality} ${property.propertyType} ${property.furnishingStatus}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [savedProperties, searchQuery]);

  const avgRent = useMemo(() => {
    if (savedProperties.length === 0) return 0;
    const sum = savedProperties.reduce((acc, item) => acc + Number(item.monthlyRent || 0), 0);
    return Math.round(sum / savedProperties.length);
  }, [savedProperties]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Personal Wishlist
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101828] dark:text-white">
            Saved Properties ({savedProperties.length || savedCount})
          </h1>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            Homes you have marked as favorites are stored here for easy side-by-side comparison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {savedProperties.length > 0 && (
            confirmClear ? (
              <div className="inline-flex items-center gap-2 p-1.5 rounded-xl border border-red-500/30 bg-red-500/5">
                <span className="text-xs font-medium text-[#EF4444] px-2">Clear all saved?</span>
                <button
                  type="button"
                  onClick={() => {
                    clearWishlist();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-semibold cursor-pointer hover:bg-red-600 transition-colors"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-secondary text-[#EF4444] border-red-500/25 hover:border-red-500/50"
              >
                <Trash2 size={15} />
                <span>Clear All</span>
              </button>
            )
          )}

          <Link to={isAuthenticated ? '/properties' : '/'} className="btn-primary">
            <span>{isAuthenticated ? 'Explore More Homes' : 'Browse Featured Homes'}</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {savedProperties.length > 0 && (
        <section className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter saved homes by title, city, locality..."
              className="input-glass pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
            <div className="text-xs text-[#4B5563] dark:text-[#A3A3A3] tabular-nums">
              Avg. Rent:{' '}
              <span className="font-mono font-semibold text-[#101828] dark:text-white">
                {formatINR(avgRent)}/mo
              </span>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-[#0A0A0A]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-2 rounded-lg cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B5563] dark:text-[#A3A3A3]'
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-2 rounded-lg cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B5563] dark:text-[#A3A3A3]'
                }`}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </section>
      )}

      {error && (
        <div className="surface-card rounded-2xl p-6 text-sm text-[#EF4444]">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div key={item} className="surface-card rounded-2xl p-4 space-y-4">
              <div className="aspect-[4/3] w-full skeleton" />
              <div className="h-5 w-3/4 skeleton" />
              <div className="h-4 w-1/2 skeleton" />
            </div>
          ))}
        </div>
      ) : savedProperties.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 sm:p-16 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl border border-red-500/25 bg-red-500/10 flex items-center justify-center text-[#EF4444]">
            <Heart size={22} />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display text-xl font-semibold text-[#101828] dark:text-white">
              Your Wishlist is Empty
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
              Tap the heart icon on any residence while browsing to add it to your Saved list and
              compare monthly rent, area, and amenities effortlessly.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link to={isAuthenticated ? '/properties' : '/'} className="btn-primary">
              {isAuthenticated ? 'Explore Properties' : 'View Featured Properties'}
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="btn-secondary">
                Sign Up to Explore All
              </Link>
            )}
          </div>
        </div>
      ) : filteredSaved.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
            No Saved Homes Match &ldquo;{searchQuery}&rdquo;
          </h2>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="btn-secondary"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-5'
          }
        >
          {filteredSaved.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              viewMode={viewMode}
              actionSlot={
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFromWishlist(property.id);
                  }}
                  aria-label={`Remove ${property.title} from Saved`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-500/30 bg-red-500/10 text-[#EF4444] text-xs font-medium hover:bg-red-500/20 cursor-pointer shrink-0"
                >
                  <Heart size={13} className="fill-current" />
                  <span>Remove</span>
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
