import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import PropertyCard from '../../components/property/PropertyCard.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { propertyService } from '../../services/propertyService.js';

export default function UserFavoritesPage() {
  const { savedIds, removeFromWishlist } = useWishlist();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    propertyService
      .getAllProperties()
      .then((propData) => {
        if (!active) return;
        setProperties(propData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load your saved properties.');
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
    const propMap = new Map(properties.map((p) => [String(p.id), p]));
    return savedIds.map((id) => propMap.get(String(id))).filter(Boolean);
  }, [savedIds, properties]);

  const filteredSaved = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return savedProperties;
    return savedProperties.filter((property) => {
      const hay = `${property.title} ${property.city} ${property.locality} ${property.propertyType}`.toLowerCase();
      return hay.includes(q);
    });
  }, [savedProperties, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Saved Homes
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            Saved Properties ({filteredSaved.length})
          </h1>
        </div>
        <Link to="/properties" className="btn-primary">
          Explore More Homes
        </Link>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      {savedProperties.length > 0 && (
        <div className="glass-card rounded-2xl p-4">
          <div className="relative max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter saved properties by city or title..."
              className="input-glass pl-10"
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div key={item} className="surface-card rounded-2xl p-4 space-y-4">
              <div className="aspect-[4/3] w-full skeleton" />
              <div className="h-5 w-3/4 skeleton" />
            </div>
          ))}
        </div>
      ) : filteredSaved.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold">
            {savedProperties.length === 0 ? 'No saved properties yet' : 'No matching saved properties'}
          </p>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            Tap the heart button on any property card to save it here for quick comparison.
          </p>
          <Link to="/properties" className="btn-primary">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSaved.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              actionSlot={
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFromWishlist(property.id);
                  }}
                  aria-label={`Remove ${property.title} from Saved`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-500/30 bg-red-500/10 text-[#EF4444] text-xs font-medium hover:bg-red-500/20 cursor-pointer"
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
