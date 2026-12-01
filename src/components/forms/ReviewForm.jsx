import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, Star } from 'lucide-react';
import { reviewService } from '../../services/reviewService.js';
import { hasMinTrimmedLength } from '../../utils/formatters.js';

export default function ReviewForm({ propertyId, user, onReviewAdded }) {
  const [selectedRating, setSelectedRating] = useState(5);
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      comment: '',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSuccessMsg('');
    try {
      const created = await reviewService.createReview({
        propertyId,
        userId: user.id,
        userName: user.name,
        rating: selectedRating,
        comment: values.comment.trim(),
      });
      setSuccessMsg('Thank you! Your review has been published.');
      reset();
      setSelectedRating(5);
      if (onReviewAdded) onReviewAdded(created);
    } catch (error) {
      setServerError(error.message || 'Unable to submit review.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="pt-5 border-t border-black/10 dark:border-white/10 space-y-4"
      noValidate
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#101828] dark:text-white">
          Write a Resident Review
        </h3>

        <div className="flex items-center gap-1" role="group" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setSelectedRating(star)}
              aria-label={`Rate ${star} out of 5`}
              className="p-1 cursor-pointer"
            >
              <Star
                size={18}
                className={
                  star <= selectedRating
                    ? 'text-[#F59E0B] fill-[#F59E0B]'
                    : 'text-[#9CA3AF] dark:text-[#525252]'
                }
              />
            </button>
          ))}
          <span className="ml-1.5 font-mono text-xs tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
            {selectedRating}/5
          </span>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-600 dark:text-red-400"
        >
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <textarea
          rows={3}
          placeholder="Share your experience with the locality, maintenance, water supply, and society..."
          className="input-glass py-3"
          {...register('comment', {
            required: 'Please write a short review before submitting.',
            validate: (value) =>
              hasMinTrimmedLength(value, 10) || 'Review must be at least 10 characters.',
          })}
        />
        {errors.comment && <p className="text-xs text-[#EF4444]">{errors.comment.message}</p>}
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary">
        {isSubmitting ? 'Publishing...' : 'Submit Review'}
      </button>
    </form>
  );
}
