import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, MapPin, RotateCcw, Search } from 'lucide-react';
import WishlistButton from '../../components/common/WishlistButton.jsx';
import ExplorePropertiesMap from '../../components/maps/ExplorePropertiesMap.jsx';
import PropertyCard from '../../components/property/PropertyCard.jsx';
import { useCities } from '../../context/CityContext.jsx';
import { propertyService } from '../../services/propertyService.js';
import {
  FURNISHING_OPTIONS,
  PROPERTY_TYPES,
  RENTAL_PREFERENCES,
} from '../../utils/formatters.js';

const ITEMS_PER_PAGE = 9;

function parseIndianDate(dateStr) {
  if (!dateStr) return 0;
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`).getTime() || 0;
  }
  return new Date(dateStr).getTime() || 0;
}

export default function ExplorePropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { cities, majorCities, nagpurLocations, customCities } = useCities();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const initialCityParam = searchParams.get('city') || '';
  const isKnownCity = cities.some((c) => c.toLowerCase() === initialCityParam.toLowerCase());

  const [locationQuery, setLocationQuery] = useState(() => (isKnownCity ? '' : initialCityParam));
  const [selectedCity, setSelectedCity] = useState(() =>
    isKnownCity
      ? cities.find((c) => c.toLowerCase() === initialCityParam.toLowerCase()) || initialCityParam
      : ''
  );
  const [selectedType, setSelectedType] = useState(() => searchParams.get('type') || '');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState(() => searchParams.get('maxRent') || '');
  const [bedrooms, setBedrooms] = useState('');
  const [furnishing, setFurnishing] = useState('');
  const [preference, setPreference] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const cityParam = searchParams.get('city') || '';
    const typeParam = searchParams.get('type') || '';
    const maxRentParam = searchParams.get('maxRent') || '';
    const matchedCity = cities.find((c) => c.toLowerCase() === cityParam.toLowerCase());
    setSelectedCity(matchedCity || '');
    setLocationQuery(matchedCity ? '' : cityParam);
    setSelectedType(typeParam);
    setMaxRent(maxRentParam);
    setCurrentPage(1);
  }, [searchParams, cities]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    propertyService
      .getAllProperties()
      .then((data) => {
        if (!active) return;
        setProperties(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load properties.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredProperties = useMemo(() => {
    const query = locationQuery.trim().toLowerCase();

    const filtered = properties.filter((item) => {
      if (query) {
        const haystack = `${item.title} ${item.city} ${item.locality} ${item.address}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (selectedCity && item.city !== selectedCity) {
        return false;
      }

      if (selectedType && item.propertyType !== selectedType) {
        return false;
      }

      if (minRent !== '' && Number(item.monthlyRent) < Number(minRent)) {
        return false;
      }

      if (maxRent !== '' && Number(item.monthlyRent) > Number(maxRent)) {
        return false;
      }

      if (bedrooms !== '') {
        if (bedrooms === '4+') {
          if (Number(item.bedrooms) < 4) return false;
        } else if (Number(item.bedrooms) !== Number(bedrooms)) {
          return false;
        }
      }

      if (furnishing && item.furnishingStatus !== furnishing) {
        return false;
      }

      if (preference) {
        const matchesPref =
          (Array.isArray(item.tenantPreferences) && item.tenantPreferences.includes(preference)) ||
          item.furnishingStatus === preference;
        if (!matchesPref) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'rent-asc') {
      sorted.sort((a, b) => Number(a.monthlyRent) - Number(b.monthlyRent));
    } else if (sortBy === 'rent-desc') {
      sorted.sort((a, b) => Number(b.monthlyRent) - Number(a.monthlyRent));
    } else {
      sorted.sort((a, b) => parseIndianDate(b.createdAt) - parseIndianDate(a.createdAt));
    }

    return sorted;
  }, [
    properties,
    locationQuery,
    selectedCity,
    selectedType,
    minRent,
    maxRent,
    bedrooms,
    furnishing,
    preference,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProperties = filteredProperties.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setLocationQuery('');
    setSelectedCity('');
    setSelectedType('');
    setMinRent('');
    setMaxRent('');
    setBedrooms('');
    setFurnishing('');
    setPreference('');
    setSortBy('latest');
    setCurrentPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Verified Inventory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101828] dark:text-white">
            Explore Rental Properties
          </h1>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] tabular-nums">
            Showing {filteredProperties.length} matching{' '}
            {filteredProperties.length === 1 ? 'property' : 'properties'} across India
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Sort properties"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="input-glass w-full sm:w-auto min-w-[180px]"
          >
            <option value="latest" className="bg-white dark:bg-[#0A0A0A]">
              Sort: Latest
            </option>
            <option value="rent-asc" className="bg-white dark:bg-[#0A0A0A]">
              Rent: Low to High
            </option>
            <option value="rent-desc" className="bg-white dark:bg-[#0A0A0A]">
              Rent: High to Low
            </option>
          </select>

          <div className="inline-flex items-center p-1 rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-[#0A0A0A]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#4B5563] dark:text-[#A3A3A3]'
              }`}
            >
              <LayoutGrid size={15} />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#4B5563] dark:text-[#A3A3A3]'
              }`}
            >
              <List size={15} />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-label="Map view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#4B5563] dark:text-[#A3A3A3]'
              }`}
            >
              <MapPin size={15} />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>

      <section className="glass-card rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
            />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => {
                setLocationQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search locality, title, city..."
              className="input-glass pl-10"
            />
          </div>

          <select
            aria-label="Filter by city"
            value={selectedCity}
            onChange={(e) => {
              setSelectedCity(e.target.value);
              setCurrentPage(1);
            }}
            className="input-glass"
          >
            <option value="" className="bg-white dark:bg-[#0A0A0A]">
              All Cities &amp; Villages
            </option>
            {customCities.length > 0 && (
              <optgroup label="Added Cities" className="bg-white dark:bg-[#0A0A0A]">
                {customCities.map((city) => (
                  <option key={`custom-${city}`} value={city} className="bg-white dark:bg-[#0A0A0A]">
                    {city}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Major Indian Cities" className="bg-white dark:bg-[#0A0A0A]">
              {majorCities.map((city) => (
                <option key={city} value={city} className="bg-white dark:bg-[#0A0A0A]">
                  {city}
                </option>
              ))}
            </optgroup>
            <optgroup
              label="Nagpur Region (30 Cities &amp; Villages)"
              className="bg-white dark:bg-[#0A0A0A]"
            >
              {nagpurLocations.map((place) => (
                <option key={place} value={place} className="bg-white dark:bg-[#0A0A0A]">
                  {place}
                </option>
              ))}
            </optgroup>
          </select>

          <select
            aria-label="Filter by property type"
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setCurrentPage(1);
            }}
            className="input-glass"
          >
            <option value="" className="bg-white dark:bg-[#0A0A0A]">
              All Property Types
            </option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type} className="bg-white dark:bg-[#0A0A0A]">
                {type}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by furnishing"
            value={furnishing}
            onChange={(e) => {
              setFurnishing(e.target.value);
              setCurrentPage(1);
            }}
            className="input-glass"
          >
            <option value="" className="bg-white dark:bg-[#0A0A0A]">
              Any Furnishing
            </option>
            {FURNISHING_OPTIONS.map((item) => (
              <option key={item} value={item} className="bg-white dark:bg-[#0A0A0A]">
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          <input
            type="number"
            min={0}
            value={minRent}
            onChange={(e) => {
              setMinRent(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Min Rent (₹)"
            className="input-glass font-mono tabular-nums"
          />

          <input
            type="number"
            min={0}
            value={maxRent}
            onChange={(e) => {
              setMaxRent(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Max Rent (₹)"
            className="input-glass font-mono tabular-nums"
          />

          <select
            aria-label="Filter by bedrooms"
            value={bedrooms}
            onChange={(e) => {
              setBedrooms(e.target.value);
              setCurrentPage(1);
            }}
            className="input-glass"
          >
            <option value="" className="bg-white dark:bg-[#0A0A0A]">
              Any Bedrooms
            </option>
            <option value="1" className="bg-white dark:bg-[#0A0A0A]">
              1 BHK / Room
            </option>
            <option value="2" className="bg-white dark:bg-[#0A0A0A]">
              2 BHK
            </option>
            <option value="3" className="bg-white dark:bg-[#0A0A0A]">
              3 BHK
            </option>
            <option value="4+" className="bg-white dark:bg-[#0A0A0A]">
              4+ BHK
            </option>
            <option value="0" className="bg-white dark:bg-[#0A0A0A]">
              Commercial
            </option>
          </select>

          <select
            aria-label="Filter by tenant preference"
            value={preference}
            onChange={(e) => {
              setPreference(e.target.value);
              setCurrentPage(1);
            }}
            className="input-glass"
          >
            <option value="" className="bg-white dark:bg-[#0A0A0A]">
              All Tenant Preferences
            </option>
            {RENTAL_PREFERENCES.map((pref) => (
              <option key={pref} value={pref} className="bg-white dark:bg-[#0A0A0A]">
                {pref}
              </option>
            ))}
          </select>

          <button type="button" onClick={resetFilters} className="btn-secondary w-full">
            <RotateCcw size={15} />
            <span>Reset Filters</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="surface-card rounded-2xl p-6 text-sm text-[#EF4444]">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="surface-card rounded-2xl p-4 space-y-4">
              <div className="aspect-[4/3] w-full skeleton" />
              <div className="h-5 w-3/4 skeleton" />
              <div className="h-4 w-1/2 skeleton" />
            </div>
          ))}
        </div>
      ) : paginatedProperties.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#101828] dark:text-white">
            No Properties Match Your Filters
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] max-w-md mx-auto">
            Try widening your monthly budget, clearing the city filter, or resetting all search
            criteria.
          </p>
          <div className="pt-2">
            <button type="button" onClick={resetFilters} className="btn-primary">
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'map' ? (
            <ExplorePropertiesMap
              properties={
                filteredProperties.length <= 12 ? filteredProperties : paginatedProperties
              }
            />
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'space-y-5'
              }
            >
              {paginatedProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  viewMode={viewMode}
                  actionSlot={
                    <WishlistButton propertyId={property.id} propertyTitle={property.title} />
                  }
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (viewMode !== 'map' || filteredProperties.length > 12) && (
            <nav
              aria-label="Property pagination"
              className="flex flex-wrap items-center justify-center gap-2 pt-4"
            >
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="btn-secondary disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`min-w-[40px] min-h-[40px] px-3 rounded-xl text-sm font-semibold tabular-nums cursor-pointer ${
                    page === safePage
                      ? 'bg-[#2563EB] text-white'
                      : 'surface-card text-[#111827] dark:text-white hover:border-[#2563EB]'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="btn-secondary disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
