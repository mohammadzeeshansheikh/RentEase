import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="glass-surface rounded-2xl w-full max-w-md p-6 space-y-5 animate-slide-up">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/10 text-[#EF4444] shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h2
                id="confirm-dialog-title"
                className="font-display text-lg font-bold text-[#101828] dark:text-white"
              >
                {title}
              </h2>
              <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] mt-1 leading-relaxed">
                {message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-lg text-[#6B7280] dark:text-[#737373] hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} disabled={loading} className="btn-secondary">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center justify-center px-5 py-2.5 min-h-[40px] rounded-xl text-sm font-semibold text-white bg-[#EF4444] hover:bg-red-600 disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
