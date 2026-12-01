import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Phone } from 'lucide-react';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { propertyService } from '../../services/propertyService.js';
import { rentalService } from '../../services/rentalService.js';
import { formatINR, formatMonthlyRent } from '../../utils/formatters.js';

const HISTORY_TABS = ['ALL', 'APPROVED', 'PENDING', 'REJECTED', 'CANCELLED'];

export default function UserHistoryPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    setLoading(true);
    Promise.all([rentalService.getRequestsByUser(user.id), propertyService.getAllProperties()])
      .then(([reqData, propData]) => {
        if (!active) return;
        setRequests(reqData);
        setProperties(propData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load booking history.');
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

  const filteredHistory = useMemo(() => {
    return [...requests]
      .reverse()
      .filter((item) => statusFilter === 'ALL' || item.status === statusFilter);
  }, [requests, statusFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          Rental Activity
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
          Booking History ({filteredHistory.length})
        </h1>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      <div className="glass-card rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
        {HISTORY_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              statusFilter === tab
                ? 'bg-[#2563EB] text-white'
                : 'text-[#4B5563] dark:text-[#A3A3A3] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="surface-card rounded-2xl h-28 skeleton" />
          ))}
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold">No booking history found</p>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            Submit a rental request on any property listing to see your timeline here.
          </p>
          <Link to="/properties" className="btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((item) => {
            const prop = propertyMap[item.propertyId];
            return (
              <div
                key={item.id}
                className="glass-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 border border-black/10 dark:border-white/10">
                    <PropertyImage
                      src={prop?.images?.[0]}
                      alt={prop?.title || 'Residence'}
                      fallbackTitle={prop?.title || 'Residence'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/properties/${item.propertyId}`}
                        className="font-display text-base font-semibold text-[#101828] dark:text-white hover:text-[#2563EB] dark:hover:text-[#3B82F6] truncate"
                      >
                        {prop?.title || `Property #${item.propertyId}`}
                      </Link>
                      <StatusLabel status={item.status} />
                    </div>
                    <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3]">
                      {prop ? `${prop.locality}, ${prop.city}` : 'Location unavailable'} · Submitted{' '}
                      <span className="font-mono tabular-nums">{item.createdAt}</span>
                    </p>
                    <p className="text-xs font-mono tabular-nums text-[#6B7280] dark:text-[#737373]">
                      Move-in: {item.preferredMoveInDate} · Occupants: {item.occupants}
                      {prop ? ` · Rent: ${formatMonthlyRent(prop.monthlyRent)} · Deposit: ${formatINR(prop.securityDeposit)}` : ''}
                    </p>
                    {item.status === 'APPROVED' && prop && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#10B981] pt-1">
                        <Phone size={13} />
                        Owner Contact: {prop.ownerName} (+91 {prop.ownerPhone})
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  to={`/properties/${item.propertyId}`}
                  className="btn-secondary shrink-0 self-start md:self-center"
                >
                  <span>View Listing</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
