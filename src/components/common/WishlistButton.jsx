import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext.jsx';

export default function WishlistButton({
  propertyId,
  propertyTitle = 'property',
  showLabel = false,
  className = '',
}) {
  const { isSaved, toggleWishlist } = useWishlist();
  const saved = isSaved(propertyId);

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleWishlist(propertyId);
  };

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${propertyTitle} from Saved` : `Save ${propertyTitle} to Wishlist`}
        className={`btn-secondary active:scale-[0.98] transition-all ${
          saved ? 'border-red-500/40 bg-red-500/10 text-[#EF4444]' : ''
        } ${className}`}
      >
        <Heart size={16} className={saved ? 'fill-[#EF4444] text-[#EF4444]' : ''} />
        <span>{saved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${propertyTitle} from Saved` : `Save ${propertyTitle} to Wishlist`}
      title={saved ? 'Remove from Saved' : 'Save to Wishlist'}
      className={`inline-flex items-center justify-center p-1.5 rounded-lg border transition-all active:scale-90 cursor-pointer shrink-0 ${
        saved
          ? 'border-red-500/40 bg-red-500/10 text-[#EF4444]'
          : 'border-black/10 dark:border-white/10 text-[#6B7280] dark:text-[#A3A3A3] hover:text-[#EF4444] hover:border-red-500/30'
      } ${className}`}
    >
      <Heart size={14} className={saved ? 'fill-[#EF4444] text-[#EF4444]' : ''} />
    </button>
  );
}
