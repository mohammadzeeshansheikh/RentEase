import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCities } from '../../context/CityContext.jsx';

const PILLARS = [
  {
    title: '01. Verified Indian Rental Details',
    body: 'Every property card documents monthly rent in INR, refundable security deposit, monthly maintenance charges, water supply schedule, and power backup.',
  },
  {
    title: '02. Preference-First Discovery',
    body: 'Whether you are looking for a family apartment in Koregaon Park, a studio in Indiranagar, or a safe Girls PG in Viman Nagar, filters match real Indian housing needs.',
  },
  {
    title: '03. Clear Request Workflow',
    body: 'Residents submit structured applications with preferred move-in dates and occupant counts, while administrators review and update availability in real time.',
  },
];

export default function AboutPage() {
  const { isAuthenticated } = useAuth();
  const { cities, majorCities, nagpurLocations, customCities } = useCities();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 animate-fade-in">
      <section className="glass-card rounded-2xl p-8 sm:p-12 space-y-4">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          About RentEase
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101828] dark:text-white max-w-3xl">
          Making Urban Renting in India Transparent and Predictable
        </h1>
        <p className="text-base text-[#4B5563] dark:text-[#A3A3A3] max-w-2xl leading-relaxed">
          Find Your Space. Make It Home. RentEase was created to replace guesswork, unverified
          listings, and unclear deposit terms with a structured digital rental experience.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <p className="text-xs text-[#6B7280] dark:text-[#737373]">Cities &amp; Villages Covered</p>
          <p className="font-mono text-3xl font-bold tabular-nums text-[#101828] dark:text-white">
            {cities.length}
          </p>
          <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3]">
            {majorCities.length} metro hubs + {nagpurLocations.length} Nagpur-region towns &amp; villages
            {customCities.length > 0 ? ` + ${customCities.length} added` : ''}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <p className="text-xs text-[#6B7280] dark:text-[#737373]">Property Categories</p>
          <p className="font-mono text-3xl font-bold tabular-nums text-[#101828] dark:text-white">
            8
          </p>
          <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3]">
            Flats, Villas, PGs, Hostels & Offices
          </p>
        </div>
        <div className="surface-card rounded-2xl p-6 space-y-1">
          <p className="text-xs text-[#6B7280] dark:text-[#737373]">Pricing Clarity</p>
          <p className="font-mono text-3xl font-bold tabular-nums text-[#10B981]">100%</p>
          <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3]">
            Upfront rent, deposit & maintenance
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PILLARS.map((item) => (
          <div key={item.title} className="surface-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              {item.title}
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
              {item.body}
            </p>
          </div>
        ))}
      </section>

      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <MapPin size={18} className="text-[#2563EB] dark:text-[#3B82F6]" />
          <h2 className="font-display text-xl font-semibold text-[#101828] dark:text-white">
            Active Rental Markets
          </h2>
        </div>
        <div className="space-y-4">
          <p className="text-xs font-semibold text-[#6B7280] dark:text-[#737373]">
            Major Indian Cities ({majorCities.length})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 text-sm">
            {majorCities.map((city) => (
              <Link
                key={city}
                to={`/properties?city=${encodeURIComponent(city)}`}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-[#2563EB] dark:hover:border-[#3B82F6] text-[#111827] dark:text-white"
              >
                <CheckCircle2 size={14} className="text-[#10B981] shrink-0" />
                <span className="truncate">{city}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-black/10 dark:border-white/10">
          <p className="text-xs font-semibold text-[#6B7280] dark:text-[#737373]">
            Cities &amp; Villages Near Nagpur ({nagpurLocations.length})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 text-sm">
            {nagpurLocations.map((place) => (
              <Link
                key={place}
                to={`/properties?city=${encodeURIComponent(place)}`}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 hover:border-[#2563EB] dark:hover:border-[#3B82F6] text-[#111827] dark:text-white"
              >
                <CheckCircle2 size={14} className="text-[#10B981] shrink-0" />
                <span className="truncate">{place}</span>
              </Link>
            ))}
          </div>
        </div>

        {customCities.length > 0 && (
          <div className="space-y-4 pt-2 border-t border-black/10 dark:border-white/10">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              Newly Added Cities &amp; Towns ({customCities.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 text-sm">
              {customCities.map((place) => (
                <Link
                  key={`custom-${place}`}
                  to={`/properties?city=${encodeURIComponent(place)}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#2563EB]/25 hover:border-[#2563EB] text-[#111827] dark:text-white"
                >
                  <CheckCircle2 size={14} className="text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                  <span className="truncate">{place}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            <Building2 size={16} />
            <span>Looking to rent a home or need support?</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/properties" className="btn-primary">
                  Explore Properties
                </Link>
                <Link to="/contact" className="btn-secondary">
                  Contact Us
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary">
                  Sign Up to Explore &amp; Contact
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
