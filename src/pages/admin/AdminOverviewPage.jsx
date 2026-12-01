import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Home,
  Users,
} from 'lucide-react';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { propertyService } from '../../services/propertyService.js';
import { rentalService } from '../../services/rentalService.js';
import { reviewService } from '../../services/reviewService.js';
import { userService } from '../../services/userService.js';
import { useCities } from '../../context/CityContext.jsx';
import { formatMonthlyRent } from '../../utils/formatters.js';

export default function AdminOverviewPage() {
  const { cities } = useCities();
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      propertyService.getAllProperties(),
      userService.getAllUsers(),
      rentalService.getAllRequests(),
      reviewService.getAllReviews(),
    ])
      .then(([propsData, usersData, reqData, revData]) => {
        if (!active) return;
        setProperties(propsData);
        setUsers(usersData);
        setRequests(reqData);
        setReviews(revData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load dashboard analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalProperties = properties.length;
    const availableProperties = properties.filter(
      (p) => p.availabilityStatus === 'AVAILABLE'
    ).length;
    const rentedProperties = properties.filter((p) => p.availabilityStatus === 'RENTED').length;
    const totalUsers = users.length;
    const totalRequests = requests.length;
    const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;

    return {
      totalProperties,
      availableProperties,
      rentedProperties,
      totalUsers,
      totalRequests,
      pendingRequests,
    };
  }, [properties, users, requests]);

  const propertyLookup = useMemo(() => {
    const map = {};
    properties.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [properties]);

  const recentRequests = useMemo(() => [...requests].slice(-5).reverse(), [requests]);
  const recentProperties = useMemo(() => [...properties].slice(-5).reverse(), [properties]);

  const recentActivities = useMemo(() => {
    const reqEvents = requests.slice(-3).map((req) => ({
      id: `act-req-${req.id}`,
      title: `Rental request from ${req.applicantName}`,
      detail: `${propertyLookup[req.propertyId]?.title || 'Property'} · Status: ${req.status}`,
      date: req.createdAt,
      to: '/admin/requests',
    }));

    const propEvents = properties.slice(-2).map((prop) => ({
      id: `act-prop-${prop.id}`,
      title: `Listing published in ${prop.city}`,
      detail: `${prop.title} · ${formatMonthlyRent(prop.monthlyRent)}`,
      date: prop.createdAt,
      to: '/admin/properties',
    }));

    const revEvents = reviews.slice(-2).map((rev) => ({
      id: `act-rev-${rev.id}`,
      title: `${rev.rating}/5 review by ${rev.userName}`,
      detail: propertyLookup[rev.propertyId]?.title || 'Listed Property',
      date: rev.createdAt,
      to: '/admin/reviews',
    }));

    return [...reqEvents, ...propEvents, ...revEvents].slice(0, 6);
  }, [requests, properties, reviews, propertyLookup]);

  const availabilityPct =
    stats.totalProperties > 0
      ? Math.round((stats.availableProperties / stats.totalProperties) * 100)
      : 0;

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="surface-card rounded-2xl p-5 space-y-3">
              <div className="h-3 w-24 skeleton" />
              <div className="h-8 w-16 skeleton" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 surface-card rounded-2xl p-6 skeleton" />
          <div className="h-72 surface-card rounded-2xl p-6 skeleton" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Administrator Overview
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            Platform Operations Summary
          </h1>
        </div>
        <Link to="/admin/properties" className="btn-primary">
          Manage Properties
        </Link>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-5 text-sm text-[#EF4444]">{error}</div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Properties"
          value={stats.totalProperties}
          subtitle={`Across ${cities.length} cities & villages`}
          icon={Building2}
        />
        <StatCard
          label="Available Properties"
          value={stats.availableProperties}
          subtitle={`${availabilityPct}% open for lease`}
          icon={CheckCircle2}
          accentClass="text-[#10B981]"
        />
        <StatCard
          label="Rented Properties"
          value={stats.rentedProperties}
          subtitle="Currently occupied"
          icon={Home}
          accentClass="text-[#F59E0B]"
        />
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          subtitle="Registered accounts"
          icon={Users}
        />
        <StatCard
          label="Total Rental Requests"
          value={stats.totalRequests}
          subtitle="All submitted applications"
          icon={ClipboardList}
        />
        <StatCard
          label="Pending Requests"
          value={stats.pendingRequests}
          subtitle="Awaiting admin decision"
          icon={Clock}
          accentClass="text-[#F59E0B]"
        />
      </section>

      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Property Availability Overview
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3]">
              Live inventory ratio between available and rented residences
            </p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-[#10B981]">
            {availabilityPct}% Available
          </span>
        </div>

        <div className="h-3 w-full rounded-full overflow-hidden bg-black/10 dark:bg-white/10">
          <div
            className="h-full bg-[#10B981] transition-all duration-300"
            style={{ width: `${availabilityPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#4B5563] dark:text-[#A3A3A3] tabular-nums">
          <span>Available: {stats.availableProperties} listings</span>
          <span>Rented: {stats.rentedProperties} listings</span>
          <span>Reviews Recorded: {reviews.length}</span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Recent Rental Requests
            </h2>
            <Link
              to="/admin/requests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] py-6">
              No rental requests have been submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B7280] dark:text-[#737373]">
                    <th className="pb-3 font-medium">Applicant</th>
                    <th className="pb-3 font-medium">Property</th>
                    <th className="pb-3 font-medium">Move-In</th>
                    <th className="pb-3 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {recentRequests.map((req) => (
                    <tr key={req.id}>
                      <td className="py-3 pr-3 font-medium text-[#101828] dark:text-white">
                        {req.applicantName}
                      </td>
                      <td className="py-3 pr-3 text-[#4B5563] dark:text-[#A3A3A3] max-w-[200px] truncate">
                        {propertyLookup[req.propertyId]?.title || `Property #${req.propertyId}`}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
                        {req.preferredMoveInDate}
                      </td>
                      <td className="py-3 text-right">
                        <StatusLabel status={req.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Recent Activities
            </h2>
          </div>

          {recentActivities.length === 0 ? (
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] py-6">
              No recent activity recorded.
            </p>
          ) : (
            <div className="divide-y divide-black/5 dark:divide-white/10">
              {recentActivities.map((activity) => (
                <Link
                  key={activity.id}
                  to={activity.to}
                  className="block py-3 first:pt-0 last:pb-0 hover:opacity-85"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#101828] dark:text-white truncate">
                      {activity.title}
                    </p>
                    <span className="font-mono text-xs tabular-nums text-[#6B7280] dark:text-[#737373] shrink-0">
                      {activity.date}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] truncate mt-0.5">
                    {activity.detail}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
            Recently Added Properties
          </h2>
          <Link
            to="/admin/properties"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline"
          >
            <span>Manage All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="divide-y divide-black/5 dark:divide-white/10">
          {recentProperties.map((prop) => (
            <div
              key={prop.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-11 rounded-lg overflow-hidden shrink-0 border border-black/10 dark:border-white/10">
                  <PropertyImage
                    src={prop.images?.[0]}
                    alt={prop.title}
                    fallbackTitle={prop.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">
                    {prop.title}
                  </p>
                  <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] truncate">
                    {prop.city} · {prop.locality} · {prop.propertyType}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-[#101828] dark:text-white">
                  {formatMonthlyRent(prop.monthlyRent)}
                </span>
                <StatusLabel status={prop.availabilityStatus} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
