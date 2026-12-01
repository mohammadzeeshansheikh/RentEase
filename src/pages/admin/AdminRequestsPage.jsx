import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, Search, X } from 'lucide-react';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import { propertyService } from '../../services/propertyService.js';
import { rentalService } from '../../services/rentalService.js';
import { formatMonthlyRent } from '../../utils/formatters.js';

const FILTER_TABS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([rentalService.getAllRequests(), propertyService.getAllProperties()])
      .then(([reqData, propData]) => {
        setRequests(reqData);
        setProperties(propData);
      })
      .catch((err) => setError(err.message || 'Unable to load rental requests.'))
      .finally(() => setLoading(false));
  }, []);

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
          const propTitle = propertyMap[req.propertyId]?.title || '';
          const hay = `${req.applicantName} ${req.email} ${req.mobile} ${propTitle}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [requests, statusFilter, searchQuery, propertyMap]);

  const handleStatusChange = async (requestId, nextStatus) => {
    setError('');
    try {
      const updated = await rentalService.updateRequestStatus(requestId, nextStatus);
      setRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));
      if (selectedRequest?.id === requestId) {
        setSelectedRequest(updated);
      }
    } catch (err) {
      setError(err.message || 'Failed to update request status.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          Rental Request Management
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
          Tenant Applications ({filteredRequests.length})
        </h1>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      <div className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => (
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

        <div className="relative w-full lg:w-80">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search applicant or property..."
            className="input-glass pl-10"
          />
        </div>
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((row) => (
              <div key={row} className="h-12 w-full skeleton" />
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            No rental requests found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B7280] dark:text-[#737373]">
                  <th className="py-3.5 px-5 font-medium">Applicant</th>
                  <th className="py-3.5 px-4 font-medium">Property</th>
                  <th className="py-3.5 px-4 font-medium">Move-In</th>
                  <th className="py-3.5 px-4 font-medium">Occupants</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/10">
                {filteredRequests.map((req) => {
                  const prop = propertyMap[req.propertyId];
                  return (
                    <tr key={req.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#101828] dark:text-white">
                          {req.applicantName}
                        </p>
                        <p className="font-mono text-xs tabular-nums text-[#6B7280] dark:text-[#737373]">
                          +91 {req.mobile}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#101828] dark:text-white max-w-[220px] truncate">
                          {prop?.title || `Property #${req.propertyId}`}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-[#737373] font-mono tabular-nums">
                          {prop ? `${prop.city} · ${formatMonthlyRent(prop.monthlyRent)}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
                        {req.preferredMoveInDate}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
                        {req.occupants}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusLabel status={req.status} />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRequest(req)}
                            aria-label="Inspect applicant details"
                            className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>
                          {req.status !== 'APPROVED' && req.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(req.id, 'APPROVED')}
                              aria-label="Approve request"
                              className="p-2 rounded-lg border border-emerald-500/30 text-[#10B981] hover:bg-emerald-500/10 cursor-pointer"
                            >
                              <Check size={15} />
                            </button>
                          )}
                          {req.status !== 'REJECTED' && req.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(req.id, 'REJECTED')}
                              aria-label="Reject request"
                              className="p-2 rounded-lg border border-red-500/30 text-[#EF4444] hover:bg-red-500/10 cursor-pointer"
                            >
                              <X size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-surface rounded-2xl w-full max-w-lg p-6 space-y-5 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                  Applicant Profile
                </p>
                <h2 className="font-display text-lg font-bold">
                  {selectedRequest.applicantName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#6B7280] dark:text-[#737373]">Property</span>
                <span className="font-semibold text-right">
                  {propertyMap[selectedRequest.propertyId]?.title || `#${selectedRequest.propertyId}`}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B7280] dark:text-[#737373]">Email</span>
                <span>{selectedRequest.email}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B7280] dark:text-[#737373]">Mobile</span>
                <span className="font-mono tabular-nums">+91 {selectedRequest.mobile}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B7280] dark:text-[#737373]">Preferred Move-In</span>
                <span className="font-mono tabular-nums">
                  {selectedRequest.preferredMoveInDate}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B7280] dark:text-[#737373]">Occupants</span>
                <span className="font-mono tabular-nums">{selectedRequest.occupants}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B7280] dark:text-[#737373]">Status</span>
                <StatusLabel status={selectedRequest.status} />
              </div>
              <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-1">
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">Applicant Message</p>
                <p className="text-[#111827] dark:text-white leading-relaxed">
                  {selectedRequest.message}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              {selectedRequest.status !== 'CANCELLED' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedRequest.id, 'REJECTED')}
                    className="btn-secondary text-[#EF4444]"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedRequest.id, 'APPROVED')}
                    className="btn-primary"
                  >
                    Approve Request
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
