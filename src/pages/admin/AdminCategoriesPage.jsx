import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import StatusLabel from '../../components/common/StatusLabel.jsx';
import { categoryService } from '../../services/categoryService.js';
import { hasMinTrimmedLength } from '../../utils/formatters.js';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    setLoading(true);
    categoryService
      .getAllCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message || 'Unable to load categories.'))
      .finally(() => setLoading(false));
  }, []);

  const openCreateModal = () => {
    setEditingCat(null);
    reset({ name: '', description: '', isActive: true });
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    reset({
      name: cat.name || '',
      description: cat.description || '',
      isActive: cat.isActive !== false,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setError('');
    try {
      if (editingCat) {
        const updated = await categoryService.updateCategory(editingCat.id, {
          name: values.name.trim(),
          description: values.description.trim(),
          isActive: Boolean(values.isActive),
        });
        setCategories((prev) => prev.map((c) => (c.id === editingCat.id ? updated : c)));
      } else {
        const created = await categoryService.createCategory({
          name: values.name.trim(),
          description: values.description.trim(),
          isActive: Boolean(values.isActive),
        });
        setCategories((prev) => [...prev, created]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save category.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryService.deleteCategory(deleteTarget.id);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Category Management
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            Property Categories ({categories.length})
          </h1>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus size={16} />
          <span>Add Category</span>
        </button>
      </div>

      {error && (
        <div className="surface-card rounded-2xl p-4 text-sm text-[#EF4444]">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="surface-card rounded-2xl p-5 h-32 skeleton" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold">No categories created</p>
          <button type="button" onClick={openCreateModal} className="btn-primary">
            Add First Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
                    {cat.name}
                  </h2>
                  <StatusLabel status={cat.isActive !== false ? 'ACTIVE' : 'INACTIVE'} />
                </div>
                <p className="text-xs font-mono text-[#6B7280] dark:text-[#737373]">
                  /{cat.slug}
                </p>
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                  {cat.description || 'No description provided.'}
                </p>
              </div>

              <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(cat)}
                  className="btn-secondary text-xs py-1.5 px-3 min-h-[34px]"
                >
                  <Edit2 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold text-[#EF4444] border border-red-500/25 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-surface rounded-2xl w-full max-w-md p-6 space-y-5 animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <h2 className="font-display text-lg font-bold">
                {editingCat ? 'Edit Category' : 'New Property Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Duplex, Penthouse"
                  className="input-glass"
                  {...register('name', {
                    required: 'Category name is required.',
                    validate: (value) =>
                      hasMinTrimmedLength(value, 2) || 'Enter at least 2 characters.',
                  })}
                />
                {errors.name && <p className="text-xs text-[#EF4444]">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Description</label>
                <textarea
                  rows={3}
                  placeholder="Brief description of this property category..."
                  className="input-glass py-3"
                  {...register('description', {
                    required: 'Description is required.',
                    validate: (value) =>
                      hasMinTrimmedLength(value, 10) || 'Description must be at least 10 characters.',
                  })}
                />
                {errors.description && (
                  <p className="text-xs text-[#EF4444]">{errors.description.message}</p>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" {...register('isActive')} />
                <span>Category is active and visible on Home Page</span>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {editingCat ? 'Save Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Are you sure you want to delete the "${deleteTarget?.name}" category?`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
