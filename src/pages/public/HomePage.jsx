import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Pause, Play, Search, ShieldCheck } from 'lucide-react';
import PropertyCard from '../../components/property/PropertyCard.jsx';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import CityCombobox from '../../components/common/CityCombobox.jsx';
import WishlistButton from '../../components/common/WishlistButton.jsx';
import { categoryService } from '../../services/categoryService.js';
import { propertyService } from '../../services/propertyService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  MAJOR_INDIAN_CITIES,
  NAGPUR_REGION_LOCATIONS,
  PROPERTY_TYPES,
} from '../../utils/formatters.js';

const BUDGET_OPTIONS = [
  { label: 'Any Budget', value: '' },
  { label: 'Up to ₹15,000/mo', value: '15000' },
  { label: 'Up to ₹30,000/mo', value: '30000' },
  { label: 'Up to ₹50,000/mo', value: '50000' },
  { label: 'Up to ₹1,00,000/mo', value: '100000' },
];

const HOW_IT_WORKS = [
  {
    step: '01. Search Verified Homes',
    detail:
      'Filter across 12 major Indian cities and 30 Nagpur-region towns & villages by monthly budget, furnishing status, and tenant preferences.',
  },
  {
    step: '02. Submit Your Rental Request',
    detail:
      'Share your preferred move-in date and household details directly through a structured application form.',
  },
  {
    step: '03. Track Approval & Move In',
    detail:
      'Monitor live status updates inside your resident dashboard from pending review through confirmed move-in.',
  },
];

const WHY_RENTEASE = [
  {
    title: 'Transparent INR Pricing',
    detail:
      'Every listing clearly displays monthly rent, refundable security deposit, and monthly maintenance charges upfront.',
  },
  {
    title: 'Indian Tenant Preferences',
    detail:
      'Filter immediately for Family Friendly, Bachelor Friendly, Girls PG, Boys PG, Pet Friendly, and Covered Parking.',
  },
  {
    title: 'Verified Property Basics',
    detail:
      'Water supply schedule, power backup availability, and locality address details are documented before you visit.',
  },
  {
    title: 'Direct Status Tracking',
    detail:
      'Shortlist favourites, submit applications, and manage pending or approved stays from one unified dashboard.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Riya Kulkarni',
    role: 'Product Designer · Mumbai',
    quote:
      'Moved from a cramped shared flat to a sunlit 2 BHK in Bandra West within 10 days, with every deposit figure clearly documented upfront.',
  },
  {
    name: 'Karthik Nair',
    role: 'Engineering Lead · Bengaluru',
    quote:
      'Filtering specifically for family-friendly 3 BHK flats with DG backup in Koramangala saved our family weeks of unverified broker visits.',
  },
  {
    name: 'Ananya Sharma',
    role: 'Architect · New Delhi',
    quote:
      'Finding a pet-friendly studio near Hauz Khas Metro used to take months. RentEase made comparing maintenance and water supply effortless.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [videoFailed, setVideoFailed] = useState(false);
  const [isTourPlaying, setIsTourPlaying] = useState(true);
  const heroVideoRef = useRef(null);

  const handleToggleHeroVideo = () => {
    const videoEl = heroVideoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
      setIsTourPlaying(true);
    } else {
      videoEl.pause();
      setIsTourPlaying(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([propertyService.getAllProperties(), categoryService.getAllCategories()])
      .then(([propsData, catsData]) => {
        if (!active) return;
        setProperties(propsData);
        setCategories(catsData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load listings right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const featuredProperties = useMemo(() => {
    const featured = properties.filter((item) => item.featured);
    return (featured.length > 0 ? featured : properties).slice(0, 6);
  }, [properties]);

  const { popularCities, nagpurBeltLocations } = useMemo(() => {
    const cityCounts = properties.reduce((acc, item) => {
      acc[item.city] = (acc[item.city] || 0) + 1;
      return acc;
    }, {});

    return {
      popularCities: MAJOR_INDIAN_CITIES.slice(0, 8).map((city) => ({
        name: city,
        count: cityCounts[city] || 0,
      })),
      nagpurBeltLocations: NAGPUR_REGION_LOCATIONS.map((city) => ({
        name: city,
        count: cityCounts[city] || 0,
      })),
    };
  }, [properties]);

  const handleHeroSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchCity.trim()) params.set('city', searchCity.trim());
    if (searchType) params.set('type', searchType);
    if (maxBudget) params.set('maxRent', maxBudget);
    const queryString = params.toString();
    navigate(queryString ? `/properties?${queryString}` : '/properties');
  };

  return (
    <div className="animate-fade-in">
      <section className="relative overflow-hidden border-b border-black/10 dark:border-white/10">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {videoFailed ? (
            <PropertyImage
              src="/images/properties/hero-apartment.jpg"
              alt="Modern residential apartment skyline in India"
              fallbackTitle="RentEase India"
              className="w-full h-full object-cover"
            />
          ) : (
            <video
              ref={heroVideoRef}
              src="/videos/house-tour.mp4"
              poster="/images/properties/hero-apartment.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onPlay={() => setIsTourPlaying(true)}
              onPause={() => setIsTourPlaying(false)}
              onError={() => setVideoFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/85" />
          <div className="hidden sm:block absolute -top-16 right-12 w-72 h-72 rounded-full bg-[#3B82F6]/20 blur-3xl animate-float-slow" />
          <div className="hidden sm:block absolute bottom-0 left-8 w-64 h-64 rounded-full bg-[#10B981]/15 blur-3xl animate-float-slow animate-delay-200" />
        </div>

        {!videoFailed && (
          <button
            type="button"
            onClick={handleToggleHeroVideo}
            aria-label={isTourPlaying ? 'Pause house tour video' : 'Play house tour video'}
            className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-black/55 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90 hover:text-white hover:bg-black/75 transition-colors cursor-pointer"
          >
            {isTourPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isTourPlaying ? 'Pause House Tour' : 'Play House Tour'}</span>
          </button>
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 lg:py-28 space-y-8 sm:space-y-10">
          <div className="max-w-3xl space-y-4 animate-slide-up">
            <p className="text-sm font-medium text-[#60A5FA]">
              Find Your Space. Make It Home.
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]">
              Find Your Perfect Home in India
            </h1>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed">
              Discover verified apartments, independent houses, villas, studios, and PG stays across
              12 major Indian cities and 30 towns &amp; villages around Nagpur with transparent INR
              rent and deposit breakdowns.
            </p>
          </div>

          <form
            onSubmit={handleHeroSearch}
            className="glass-card bg-white/95 dark:bg-[#0A0A0A]/90 rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4 space-y-1.5">
              <label
                htmlFor="hero-city"
                className="block text-xs font-medium text-[#4B5563] dark:text-[#A3A3A3]"
              >
                City or Locality
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-[#6B7280] dark:text-[#737373]"
                />
                <CityCombobox
                  id="hero-city"
                  hasLeadingIcon
                  allowEmpty
                  emptyLabel="All Cities & Villages"
                  value={searchCity}
                  onChange={setSearchCity}
                  placeholder="Select or type city (Mumbai, Nagpur, Wardha...)"
                />
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label
                htmlFor="hero-type"
                className="block text-xs font-medium text-[#4B5563] dark:text-[#A3A3A3]"
              >
                Property Type
              </label>
              <select
                id="hero-type"
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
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
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label
                htmlFor="hero-budget"
                className="block text-xs font-medium text-[#4B5563] dark:text-[#A3A3A3]"
              >
                Monthly Budget
              </label>
              <select
                id="hero-budget"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="input-glass"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option
                    key={option.label}
                    value={option.value}
                    className="bg-white dark:bg-[#0A0A0A]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="btn-primary w-full">
                <Search size={16} />
                <span>Search Properties</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              Curated Homes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
              Featured Properties Across India
            </h2>
          </div>
          <Link
            to={isAuthenticated ? '/properties' : '/register'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline whitespace-nowrap"
          >
            <span>{isAuthenticated ? 'Explore All Listings' : 'Sign Up to Explore All'}</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {error && (
          <div className="surface-card rounded-2xl p-6 text-sm text-[#EF4444]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="surface-card rounded-2xl overflow-hidden p-4 space-y-4">
                <div className="aspect-[4/3] w-full skeleton" />
                <div className="h-5 w-3/4 skeleton" />
                <div className="h-4 w-1/2 skeleton" />
              </div>
            ))}
          </div>
        ) : featuredProperties.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-semibold">No featured listings available</p>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
              Start JSON Server with <span className="font-mono">npm run api</span> or browse all
              properties.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                actionSlot={
                  <WishlistButton propertyId={property.id} propertyTitle={property.title} />
                }
              />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-black/10 dark:border-white/10 bg-white/50 dark:bg-[#050505]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              Explore by City
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
              Popular Cities
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {popularCities.map((city) => (
              <Link
                key={city.name}
                to={`/properties?city=${encodeURIComponent(city.name)}`}
                className="surface-card rounded-2xl p-5 hover:border-[#2563EB]/40 dark:hover:border-[#3B82F6]/40 transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                    {city.name}
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#737373] tabular-nums mt-0.5">
                    {city.count} {city.count === 1 ? 'listing' : 'listings'}
                  </p>
                </div>
                <ArrowRight size={16} className="text-[#2563EB] dark:text-[#3B82F6] shrink-0" />
              </Link>
            ))}
          </div>

          <div className="pt-6 border-t border-black/10 dark:border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                  Nagpur Belt Coverage
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101828] dark:text-white">
                  30 Cities &amp; Villages Near Nagpur
                </h3>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#737373]">
                Covering MIDC corridors, tehsil headquarters, and surrounding residential villages
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
              {nagpurBeltLocations.map((place) => (
                <Link
                  key={place.name}
                  to={`/properties?city=${encodeURIComponent(place.name)}`}
                  className="glass-card rounded-xl px-3.5 py-2.5 hover:border-[#2563EB]/40 dark:hover:border-[#3B82F6]/40 transition-colors flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-semibold text-[#101828] dark:text-white truncate">
                    {place.name}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#2563EB] dark:text-[#60A5FA] shrink-0">
                    {place.count}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Space Types
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
            Property Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories
            .filter((cat) => cat.isActive !== false)
            .map((category) => (
              <Link
                key={category.id}
                to={`/properties?type=${encodeURIComponent(category.name)}`}
                className="glass-card rounded-2xl p-5 space-y-2 hover:border-[#2563EB]/40 dark:hover:border-[#3B82F6]/40 transition-colors"
              >
                <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                  {category.name}
                </h3>
                <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                  {category.description}
                </p>
              </Link>
            ))}
        </div>
      </section>

      <section className="border-y border-black/10 dark:border-white/10 bg-white/50 dark:bg-[#050505]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              Simple Rental Flow
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
              How RentEase Works
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
              From shortlisting a residence to tracking your approval, every step is built around
              clear communication and verified Indian rental terms.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-black/10 dark:divide-white/10 surface-card rounded-2xl px-6">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="py-5 space-y-1.5">
                <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                  {item.step}
                </h3>
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Why Choose RentEase
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
            Designed Around Indian Renters
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WHY_RENTEASE.map((item) => (
            <div key={item.title} className="surface-card rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={18} className="text-[#10B981] shrink-0" />
                <h3 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                  {item.title}
                </h3>
              </div>
              <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-black/10 dark:border-white/10 bg-white/50 dark:bg-[#050505]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              Resident Stories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
              Trusted by Tenants Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                  “{item.quote}”
                </p>
                <footer className="pt-3 border-t border-black/10 dark:border-white/10">
                  <p className="text-sm font-semibold text-[#101828] dark:text-white">{item.name}</p>
                  <p className="text-xs text-[#6B7280] dark:text-[#737373]">{item.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="glass-card rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
              Ready to Find Your Next Residence?
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A3A3A3]">
              {isAuthenticated
                ? 'Explore all verified rental homes across 12 major Indian cities and 30 Nagpur-region towns & villages.'
                : 'Sign up in under a minute to explore full property directories across India & Nagpur region, save favourites, and contact our team.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <>
                <Link to="/properties" className="btn-primary">
                  Browse Properties
                </Link>
                <Link to={isAdmin ? '/admin' : '/user'} className="btn-secondary">
                  Go to Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary">
                  Sign Up to Explore
                </Link>
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
