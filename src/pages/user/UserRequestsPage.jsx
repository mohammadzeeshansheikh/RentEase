import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Search, XCircle } from 'lucide-react';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { propertyService } from '../../services/propertyService.js';
import { rentalService } from '../../services/rentalService.js';
import { formatMonthlyRent } from '../../utils/formatters.js';

const STATUS_TABS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

export default function UserRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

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
        setError(err.message || 'Unable to load your rental requests.');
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

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...requests]
      .reverse()
      .filter((req) => {
        if (statusFilter !== 'ALL' && req.status !== statusFilter) return false;
        if (q) {
          const prop = propertyMap[req.propertyId];
          const hay = `${prop?.title || ''} ${prop?.city || ''} ${req.message || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [requests, statusFilter, searchQuery, propertyMap]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setError('');
    try {
      const updated = await rentalService.cancelRequest(cancelTarget.id);
      setRequests((prev) => prev.map((r) => (r.id === cancelTarget.id ? updated : r)));
      setCancelTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to cancel rental request.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Applications
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            My Rental Requests ({filteredRequests.length})
          </h1>
        </div>
        <Link to="/properties" className="btn-primary">
          Find More Properties
        </Link>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      <div className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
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

        <div className="relative w-full lg:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search property or city..."
            className="input-glass pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="surface-card rounded-2xl h-32 skeleton" />
          ))}
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold">No rental requests found</p>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            Browse verified homes and submit a rental application whenever you are ready.
          </p>
          <Link to="/properties" className="btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => {
            const prop = propertyMap[req.propertyId];
            return (
              <div
                key={req.id}
                className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0 border border-black/10 dark:border-white/10">
                    <PropertyImage
                      src={prop?.images?.[0]}
                      alt={prop?.title || 'Property'}
                      fallbackTitle={prop?.title || 'Property'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/properties/${req.propertyId}`}
                        className="font-display text-base font-semibold text-[#101828] dark:text-white hover:text-[#2563EB] dark:hover:text-[#3B82F6] truncate"
                      >
                        {prop?.title || `Property #${req.propertyId}`}
                      </Link>
                      <StatusLabel status={req.status} />
                    </div>
                    <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] font-mono tabular-nums">
                      {prop ? `${prop.city} · ${formatMonthlyRent(prop.monthlyRent)}` : ''} · Move-in:{' '}
                      {req.preferredMoveInDate} · Occupants: {req.occupants}
                    </p>
                    <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] line-clamp-2">
                      {req.message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link to={`/properties/${req.propertyId}`} className="btn-secondary">
                    <span>Property</span>
                    <ExternalLink size={14} />
                  </Link>
                  {req.status === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(req)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-sm font-semibold text-[#EF4444] border border-red-500/25 hover:bg-red-500/10 cursor-pointer"
                    >
                      <XCircle size={15} />
                      <span>Cancel Request</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Rental Request"
        message={`Are you sure you want to cancel your pending request for "${
          propertyMap[cancelTarget?.propertyId]?.title || 'this property'
        }"?`}
        confirmLabel="Cancel Request"
        cancelLabel="Keep Request"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
