import { useEffect, useMemo, useState } from 'react';
import { Search, Star, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { propertyService } from '../../services/propertyService.js';
import { reviewService } from '../../services/reviewService.js';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([reviewService.getAllReviews(), propertyService.getAllProperties()])
      .then(([revData, propData]) => {
        setReviews(revData);
        setProperties(propData);
      })
      .catch((err) => setError(err.message || 'Unable to load reviews.'))
      .finally(() => setLoading(false));
  }, []);

  const propertyMap = useMemo(() => {
    const map = {};
    properties.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [properties]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '0.0';
    const total = reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...reviews]
      .reverse()
      .filter((rev) => {
        if (ratingFilter === '5' && Number(rev.rating) !== 5) return false;
        if (ratingFilter === '4' && Number(rev.rating) !== 4) return false;
        if (ratingFilter === 'low' && Number(rev.rating) > 3) return false;
        if (q) {
          const propTitle = propertyMap[rev.propertyId]?.title || '';
          const hay = `${rev.userName} ${rev.comment} ${propTitle}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [reviews, searchQuery, ratingFilter, propertyMap]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await reviewService.deleteReview(deleteTarget.id);
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Unable to delete review.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Review Moderation
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white mt-1">
            Resident Reviews ({reviews.length})
          </h1>
        </div>
        <div className="surface-card rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm">
          <Star size={16} className="text-[#F59E0B] fill-current" />
          <span className="font-mono font-bold tabular-nums">{averageRating}/5</span>
          <span className="text-xs text-[#6B7280] dark:text-[#737373]">Average Rating</span>
        </div>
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
            placeholder="Search by reviewer, property, or comment..."
            className="input-glass pl-10"
          />
        </div>

        <select
          aria-label="Filter by rating"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="input-glass"
        >
          <option value="" className="bg-white dark:bg-[#0A0A0A]">
            All Ratings
          </option>
          <option value="5" className="bg-white dark:bg-[#0A0A0A]">
            5 Stars
          </option>
          <option value="4" className="bg-white dark:bg-[#0A0A0A]">
            4 Stars
          </option>
          <option value="low" className="bg-white dark:bg-[#0A0A0A]">
            3 Stars & Below
          </option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="surface-card rounded-2xl h-24 skeleton" />
          ))}
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[#4B5563] dark:text-[#A3A3A3]">
          No reviews match your filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((rev) => {
            const prop = propertyMap[rev.propertyId];
            return (
              <div
                key={rev.id}
                className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-[#101828] dark:text-white">
                      {rev.userName}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-[#F59E0B]">
                      <Star size={13} className="fill-current" />
                      {rev.rating}/5
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#6B7280] dark:text-[#737373]">
                      {rev.createdAt}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#2563EB] dark:text-[#3B82F6]">
                    {prop?.title || `Property #${rev.propertyId}`}
                  </p>
                  <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                    {rev.comment}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  aria-label="Delete review"
                  className="self-start inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#EF4444] border border-red-500/25 hover:bg-red-500/10 shrink-0 cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Resident Review"
        message={`Remove review by ${deleteTarget?.userName}? This cannot be undone.`}
        confirmLabel="Delete Review"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
