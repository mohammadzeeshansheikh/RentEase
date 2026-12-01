import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import PropertyFormModal from '../../components/forms/PropertyFormModal.jsx';
import { useCities } from '../../context/CityContext.jsx';
import { categoryService } from '../../services/categoryService.js';
import { propertyService } from '../../services/propertyService.js';
import { formatMonthlyRent } from '../../utils/formatters.js';

export default function AdminPropertiesPage() {
  const { cities } = useCities();
  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([propertyService.getAllProperties(), categoryService.getAllCategories()])
      .then(([propsData, catsData]) => {
        setProperties(propsData);
        setCategories(catsData);
      })
      .catch((err) => setError(err.message || 'Failed to load properties.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return properties.filter((item) => {
      if (q) {
        const hay = `${item.title} ${item.city} ${item.locality} ${item.propertyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (cityFilter && item.city !== cityFilter) return false;
      if (statusFilter && item.availabilityStatus !== statusFilter) return false;
      return true;
    });
  }, [properties, searchQuery, cityFilter, statusFilter]);

  const handleSaveProperty = async (payload) => {
    if (editingProperty) {
      const updated = await propertyService.updateProperty(editingProperty.id, payload);
      setProperties((prev) => prev.map((p) => (p.id === editingProperty.id ? updated : p)));
    } else {
      const created = await propertyService.createProperty(payload);
      setProperties((prev) => [created, ...prev]);
    }
  };

  const handleToggleAvailability = async (property) => {
    const nextStatus = property.availabilityStatus === 'AVAILABLE' ? 'RENTED' : 'AVAILABLE';
    try {
      const updated = await propertyService.updateProperty(property.id, {
        availabilityStatus: nextStatus,
      });
      setProperties((prev) => prev.map((p) => (p.id === property.id ? updated : p)));
    } catch (err) {
      setError(err.message || 'Unable to update availability.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await propertyService.deleteProperty(deleteTarget.id);
      setProperties((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete property.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Property Management
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            Manage Listings ({filteredProperties.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProperty(null);
            setFormOpen(true);
          }}
          className="btn-primary"
        >
          <Plus size={16} />
          <span>Add Property</span>
        </button>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, city, locality, type..."
            className="input-glass pl-10"
          />
        </div>

        <select
          aria-label="Filter by city"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="input-glass"
        >
          <option value="" className="bg-white dark:bg-[#0A0A0A]">
            All Cities
          </option>
          {cities.map((city) => (
            <option key={city} value={city} className="bg-white dark:bg-[#0A0A0A]">
              {city}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by availability"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-glass"
        >
          <option value="" className="bg-white dark:bg-[#0A0A0A]">
            All Availability
          </option>
          <option value="AVAILABLE" className="bg-white dark:bg-[#0A0A0A]">
            Available
          </option>
          <option value="RENTED" className="bg-white dark:bg-[#0A0A0A]">
            Rented
          </option>
        </select>
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 w-full skeleton" />
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="font-display text-lg font-semibold">No matching properties</p>
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
              Adjust your search filters or add a new property listing.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B7280] dark:text-[#737373]">
                  <th className="py-3.5 px-5 font-medium">Property</th>
                  <th className="py-3.5 px-4 font-medium">City</th>
                  <th className="py-3.5 px-4 font-medium">Type</th>
                  <th className="py-3.5 px-4 font-medium">Rent</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/10">
                {filteredProperties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0 border border-black/10 dark:border-white/10">
                          <PropertyImage
                            src={prop.images?.[0]}
                            alt={prop.title}
                            fallbackTitle={prop.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#101828] dark:text-white truncate max-w-[240px]">
                            {prop.title}
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-[#737373] truncate">
                            {prop.locality}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5563] dark:text-[#A3A3A3] whitespace-nowrap">
                      {prop.city}
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5563] dark:text-[#A3A3A3] whitespace-nowrap">
                      {prop.propertyType}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold tabular-nums whitespace-nowrap">
                      {formatMonthlyRent(prop.monthlyRent)}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(prop)}
                        title="Click to toggle availability"
                        className="cursor-pointer hover:opacity-80"
                      >
                        <StatusLabel status={prop.availabilityStatus} />
                      </button>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/properties/${prop.id}`}
                          aria-label={`View ${prop.title}`}
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white"
                        >
                          <ExternalLink size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProperty(prop);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${prop.title}`}
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#2563EB] dark:text-[#3B82F6] hover:bg-[#2563EB]/10 cursor-pointer"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(prop)}
                          aria-label={`Delete ${prop.title}`}
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#EF4444] hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PropertyFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editingProperty}
        categories={categories}
        onSave={handleSaveProperty}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Property Listing"
        message={`Are you sure you want to permanently remove "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Property"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
