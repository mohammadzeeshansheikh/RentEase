import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, Clock, Heart, Search } from 'lucide-react';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { propertyService } from '../../services/propertyService.js';
import { rentalService } from '../../services/rentalService.js';
import { formatMonthlyRent } from '../../utils/formatters.js';

export default function UserOverviewPage() {
  const { user } = useAuth();
  const { savedIds } = useWishlist();
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    setLoading(true);
    Promise.all([
      rentalService.getRequestsByUser(user.id),
      propertyService.getAllProperties(),
    ])
      .then(([reqData, propData]) => {
        if (!active) return;
        setRequests(reqData);
        setProperties(propData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load your dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const propertyMap = useMemo(() => {
    const map = {};
    properties.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [properties]);

  const stats = useMemo(() => {
    const totalRequests = requests.length;
    const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
    const approvedRequests = requests.filter((r) => r.status === 'APPROVED').length;
    const totalFavorites = savedIds.length;
    return { totalRequests, pendingRequests, approvedRequests, totalFavorites };
  }, [requests, savedIds.length]);

  const recentRequests = useMemo(() => [...requests].slice(-4).reverse(), [requests]);
  const savedProperties = useMemo(
    () =>
      savedIds
        .map((id) => propertyMap[id])
        .filter(Boolean)
        .slice(0, 3),
    [savedIds, propertyMap]
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="surface-card rounded-2xl p-5 space-y-3">
              <div className="h-3 w-24 skeleton" />
              <div className="h-8 w-14 skeleton" />
            </div>
          ))}
        </div>
        <div className="h-64 surface-card rounded-2xl skeleton" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Resident Dashboard
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] mt-1">
            Track your rental requests, saved favourites, and approved residences across India.
          </p>
        </div>

        <Link to="/properties" className="btn-primary">
          <Search size={16} />
          <span>Browse Properties</span>
        </Link>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Rental Requests"
          value={stats.totalRequests}
          subtitle="Submitted applications"
          icon={ClipboardList}
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingRequests}
          subtitle="Awaiting review"
          icon={Clock}
          accentClass="text-[#F59E0B]"
        />
        <StatCard
          label="Approved Requests"
          value={stats.approvedRequests}
          subtitle="Ready for move-in"
          icon={CheckCircle2}
          accentClass="text-[#10B981]"
        />
        <StatCard
          label="Saved Properties"
          value={stats.totalFavorites}
          subtitle="Wishlist homes"
          icon={Heart}
          accentClass="text-[#EF4444]"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Recent Rental Requests
            </h2>
            <Link
              to="/user/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
            >
              <span>Manage Requests</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                You have not submitted any rental requests yet.
              </p>
              <Link to="/properties" className="btn-secondary">
                Explore Available Homes
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/10">
              {recentRequests.map((req) => {
                const prop = propertyMap[req.propertyId];
                return (
                  <div
                    key={req.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/properties/${req.propertyId}`}
                        className="font-semibold text-sm text-[#101828] dark:text-white hover:text-[#2563EB] dark:hover:text-[#3B82F6] truncate block"
                      >
                        {prop?.title || `Property #${req.propertyId}`}
                      </Link>
                      <p className="text-xs text-[#6B7280] dark:text-[#737373] font-mono tabular-nums mt-0.5">
                        Move-in: {req.preferredMoveInDate} · {req.occupants}{' '}
                        {req.occupants === 1 ? 'occupant' : 'occupants'}
                      </p>
                    </div>
                    <StatusLabel status={req.status} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Saved Properties
            </h2>
            <Link
              to="/user/favorites"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {savedProperties.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                Save properties while browsing to compare them easily.
              </p>
              <Link to="/properties" className="btn-secondary">
                Browse Listings
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {savedProperties.map((prop) => (
                <Link
                  key={prop.id}
                  to={`/properties/${prop.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-black/10 dark:border-white/10 hover:border-[#2563EB] dark:hover:border-[#3B82F6] transition-colors"
                >
                  <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0">
                    <PropertyImage
                      src={prop.images?.[0]}
                      alt={prop.title}
                      fallbackTitle={prop.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">
                      {prop.title}
                    </p>
                    <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] font-mono tabular-nums">
                      {prop.city} · {formatMonthlyRent(prop.monthlyRent)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
