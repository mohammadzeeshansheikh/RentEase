import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Edit2, Eye, Power, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import CityCombobox from '../../components/common/CityCombobox.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCities } from '../../context/CityContext.jsx';
import { userService } from '../../services/userService.js';
import {
  INDIAN_PHONE_REGEX,
  hasMinTrimmedLength,
  isValidCityName,
} from '../../utils/formatters.js';

export default function AdminUsersPage() {
  const { user: currentUser, updateAuthUser } = useAuth();
  const { addCity } = useCities();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [viewingUser, setViewingUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    setLoading(true);
    userService
      .getAllUsers()
      .then((data) => setUsers(data))
      .catch((err) => setError(err.message || 'Unable to load users.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (editingUser) {
      reset({
        name: editingUser.name || '',
        phone: editingUser.phone || '',
        city: editingUser.city || 'Nagpur',
        role: editingUser.role || 'USER',
      });
    }
  }, [editingUser, reset]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (q) {
        const hay = `${u.name} ${u.email} ${u.phone} ${u.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (roleFilter && u.role !== roleFilter) return false;
      return true;
    });
  }, [users, searchQuery, roleFilter]);

  const handleToggleStatus = async (target) => {
    if (target.id === currentUser?.id) return;
    try {
      const updated = await userService.toggleUserStatus(target.id, target.status);
      setUsers((prev) => prev.map((u) => (u.id === target.id ? updated : u)));
    } catch (err) {
      setError(err.message || 'Unable to update user status.');
    }
  };

  const handleEditSubmit = async (values) => {
    if (!editingUser) return;
    setError('');
    const isSelf = editingUser.id === currentUser?.id;
    const safeRole = isSelf ? 'ADMIN' : values.role;
    try {
      const savedCity = addCity(values.city) || values.city.trim();
      const updated = await userService.updateUser(editingUser.id, {
        name: values.name.trim(),
        phone: values.phone.trim(),
        city: savedCity,
        role: safeRole,
      });
      setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? updated : u)));
      if (isSelf) {
        updateAuthUser(updated);
      }
      setEditingUser(null);
    } catch (err) {
      setError(err.message || 'Failed to update user details.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deleteTarget.id === currentUser?.id) return;
    setDeleting(true);
    try {
      await userService.deleteUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete user.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
          User Management
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
          Registered Accounts ({filteredUsers.length})
        </h1>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative md:col-span-2">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#737373]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, mobile, or city..."
            className="input-glass pl-10"
          />
        </div>

        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-glass"
        >
          <option value="" className="bg-white dark:bg-[#0A0A0A]">
            All Roles
          </option>
          <option value="USER" className="bg-white dark:bg-[#0A0A0A]">
            Resident (USER)
          </option>
          <option value="ADMIN" className="bg-white dark:bg-[#0A0A0A]">
            Administrator (ADMIN)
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
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            No registered users match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 text-xs text-[#6B7280] dark:text-[#737373]">
                  <th className="py-3.5 px-5 font-medium">Name & Email</th>
                  <th className="py-3.5 px-4 font-medium">Mobile</th>
                  <th className="py-3.5 px-4 font-medium">City</th>
                  <th className="py-3.5 px-4 font-medium">Role</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/10">
                {filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#101828] dark:text-white">
                          {u.name} {isSelf && <span className="text-xs text-[#2563EB]">(You)</span>}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-[#737373]">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
                        +91 {u.phone}
                      </td>
                      <td className="py-3.5 px-4 text-[#4B5563] dark:text-[#A3A3A3]">
                        {u.city || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#101828] dark:text-white">
                          {u.role === 'ADMIN' && <ShieldCheck size={14} className="text-[#2563EB]" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusLabel status={u.status} />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingUser(u)}
                            aria-label={`View ${u.name}`}
                            className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUser(u)}
                            aria-label={`Edit ${u.name}`}
                            className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#2563EB] dark:text-[#3B82F6] hover:bg-[#2563EB]/10 cursor-pointer"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleStatus(u)}
                            title={
                              isSelf
                                ? 'Cannot deactivate your own account'
                                : u.status === 'ACTIVE'
                                ? 'Deactivate user'
                                : 'Activate user'
                            }
                            className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#F59E0B] hover:bg-amber-500/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Power size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(u)}
                            title={
                              isSelf ? 'Cannot delete your own administrator account' : 'Delete user'
                            }
                            className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-[#EF4444] hover:bg-red-500/10 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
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

      {viewingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-surface rounded-2xl w-full max-w-md p-6 space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <h2 className="font-display text-lg font-bold">Account Details</h2>
              <button
                type="button"
                onClick={() => setViewingUser(null)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">Name</span>
                <span className="font-semibold">{viewingUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">Email</span>
                <span>{viewingUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">Phone</span>
                <span className="font-mono tabular-nums">+91 {viewingUser.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">City</span>
                <span>{viewingUser.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">Role</span>
                <span className="font-semibold">{viewingUser.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">Status</span>
                <StatusLabel status={viewingUser.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280] dark:text-[#737373]">Joined</span>
                <span className="font-mono tabular-nums">{viewingUser.createdAt}</span>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setViewingUser(null)} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-surface rounded-2xl w-full max-w-md p-6 space-y-4 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <h2 className="font-display text-lg font-bold">Edit User Information</h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleEditSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Full Name</label>
                <input
                  type="text"
                  className="input-glass"
                  {...register('name', {
                    required: 'Full name is required.',
                    validate: (value) =>
                      hasMinTrimmedLength(value, 3) || 'Full name must be at least 3 characters.',
                  })}
                />
                {errors.name && <p className="text-xs text-[#EF4444]">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Mobile Number</label>
                <input
                  type="tel"
                  maxLength={10}
                  className="input-glass font-mono tabular-nums"
                  {...register('phone', {
                    required: 'Mobile number is required.',
                    validate: (value) =>
                      INDIAN_PHONE_REGEX.test(String(value || '').trim()) ||
                      'Valid 10-digit Indian mobile required.',
                  })}
                />
                {errors.phone && <p className="text-xs text-[#EF4444]">{errors.phone.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-user-city" className="block text-sm font-medium">
                  City
                </label>
                <Controller
                  name="city"
                  control={control}
                  rules={{
                    required: 'City is required.',
                    validate: (value) =>
                      isValidCityName(value) || 'Enter a valid city name (at least 2 letters).',
                  }}
                  render={({ field }) => (
                    <CityCombobox
                      id="admin-user-city"
                      value={field.value || ''}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Select or write city..."
                    />
                  )}
                />
                {errors.city && <p className="text-xs text-[#EF4444]">{errors.city.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Role</label>
                <select
                  className="input-glass disabled:opacity-60"
                  disabled={editingUser.id === currentUser?.id}
                  {...register('role')}
                >
                  <option value="USER" className="bg-white dark:bg-[#0A0A0A]">
                    USER
                  </option>
                  <option value="ADMIN" className="bg-white dark:bg-[#0A0A0A]">
                    ADMIN
                  </option>
                </select>
                {editingUser.id === currentUser?.id && (
                  <p className="text-xs text-[#6B7280] dark:text-[#737373]">
                    Your own administrator role cannot be removed.
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete User Account"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.email})?`}
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
