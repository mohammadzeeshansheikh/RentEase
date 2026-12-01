import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { rentalService } from '../../services/rentalService.js';
import {
  EMAIL_REGEX,
  INDIAN_PHONE_REGEX,
  formatInputDateToIN,
  formatMonthlyRent,
  getTodayISODate,
  hasMinTrimmedLength,
  isPastDate,
  parseDateToLocalMidnight,
} from '../../utils/formatters.js';

export default function RentalRequestModal({ isOpen, onClose, property, user, onSuccess }) {
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      applicantName: user?.name || '',
      mobile: user?.phone || '',
      email: user?.email || '',
      preferredMoveInDate: '',
      occupants: 1,
      message: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      setServerError('');
      setSubmitted(false);
      reset({
        applicantName: user?.name || '',
        mobile: user?.phone || '',
        email: user?.email || '',
        preferredMoveInDate: '',
        occupants: 1,
        message: '',
      });
    }
  }, [isOpen, user, reset]);

  if (!isOpen || !property) {
    return null;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const created = await rentalService.createRequest({
        propertyId: property.id,
        userId: user.id,
        applicantName: values.applicantName.trim(),
        mobile: values.mobile.trim(),
        email: values.email.trim().toLowerCase(),
        preferredMoveInDate: formatInputDateToIN(values.preferredMoveInDate),
        occupants: Number(values.occupants),
        message: values.message.trim(),
      });
      setSubmitted(true);
      if (onSuccess) onSuccess(created);
    } catch (error) {
      setServerError(error.message || 'Failed to submit rental request.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rental-request-title"
    >
      <div className="glass-surface rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 animate-slide-up">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
              Rental Application
            </p>
            <h2
              id="rental-request-title"
              className="font-display text-xl font-bold text-[#101828] dark:text-white mt-0.5"
            >
              {property.title}
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] mt-1 font-mono tabular-nums">
              {property.locality}, {property.city} · {formatMonthlyRent(property.monthlyRent)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl border border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-4 py-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-sm text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Rental Request Submitted</p>
                <p className="mt-1">
                  Your application for {property.title} is now pending review. Track updates anytime
                  in your Tenant Dashboard.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={onClose} className="btn-primary">
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-sm text-red-600 dark:text-red-400"
              >
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="req-name"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Applicant Name
                </label>
                <input
                  id="req-name"
                  type="text"
                  className="input-glass"
                  {...register('applicantName', {
                    required: 'Applicant name is required.',
                    validate: (value) =>
                      hasMinTrimmedLength(value, 3) || 'Enter at least 3 characters.',
                  })}
                />
                {errors.applicantName && (
                  <p className="text-xs text-[#EF4444]">{errors.applicantName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="req-mobile"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Mobile Number
                </label>
                <input
                  id="req-mobile"
                  type="tel"
                  maxLength={10}
                  placeholder="98XXXXXXXX"
                  className="input-glass font-mono tabular-nums"
                  {...register('mobile', {
                    required: 'Mobile number is required.',
                    validate: (value) =>
                      INDIAN_PHONE_REGEX.test(String(value || '').trim()) ||
                      'Enter a valid 10-digit Indian mobile number.',
                  })}
                />
                {errors.mobile && (
                  <p className="text-xs text-[#EF4444]">{errors.mobile.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="req-email"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Email Address
                </label>
                <input
                  id="req-email"
                  type="email"
                  className="input-glass"
                  {...register('email', {
                    required: 'Email address is required.',
                    validate: (value) =>
                      EMAIL_REGEX.test(String(value || '').trim()) ||
                      'Enter a valid email address.',
                  })}
                />
                {errors.email && (
                  <p className="text-xs text-[#EF4444]">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="req-movein"
                  className="block text-sm font-medium text-[#111827] dark:text-white"
                >
                  Preferred Moving Date
                </label>
                <input
                  id="req-movein"
                  type="date"
                  min={getTodayISODate()}
                  className="input-glass font-mono tabular-nums"
                  {...register('preferredMoveInDate', {
                    required: 'Preferred moving date is required.',
                    validate: (value) => {
                      if (!parseDateToLocalMidnight(value)) {
                        return 'Enter a valid moving date.';
                      }
                      if (isPastDate(value)) {
                        return 'Preferred moving date cannot be in the past. Choose today or a future date.';
                      }
                      return true;
                    },
                  })}
                />
                {errors.preferredMoveInDate && (
                  <p className="text-xs text-[#EF4444]">{errors.preferredMoveInDate.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="req-occupants"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Number of Occupants
              </label>
              <input
                id="req-occupants"
                type="number"
                min={1}
                max={12}
                step={1}
                className="input-glass font-mono tabular-nums"
                {...register('occupants', {
                  required: 'Number of occupants is required.',
                  min: { value: 1, message: 'At least 1 occupant is required.' },
                  max: { value: 12, message: 'Maximum 12 occupants allowed.' },
                  validate: (value) =>
                    Number.isInteger(Number(value)) || 'Enter a whole number between 1 and 12.',
                })}
              />
              {errors.occupants && (
                <p className="text-xs text-[#EF4444]">{errors.occupants.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="req-message"
                className="block text-sm font-medium text-[#111827] dark:text-white"
              >
                Additional Message
              </label>
              <textarea
                id="req-message"
                rows={3}
                placeholder="Share occupation, preferred visit timing, or stay duration..."
                className="input-glass py-3"
                {...register('message', {
                  required: 'Please provide a brief introduction.',
                  validate: (value) =>
                    hasMinTrimmedLength(value, 10) || 'Enter at least 10 characters.',
                })}
              />
              {errors.message && (
                <p className="text-xs text-[#EF4444]">{errors.message.message}</p>
              )}
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Rental Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
