import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Mail,
  MapPin,
  Maximize2,
  Pause,
  Phone,
  Play,
  Star,
  User,
  Zap,
} from 'lucide-react';
import PropertyImage from '../../components/common/PropertyImage.jsx';
import WishlistButton from '../../components/common/WishlistButton.jsx';
import PropertyNeighborhoodMap from '../../components/maps/PropertyNeighborhoodMap.jsx';
import RentalRequestModal from '../../components/forms/RentalRequestModal.jsx';
import ReviewForm from '../../components/forms/ReviewForm.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { propertyService } from '../../services/propertyService.js';
import { reviewService } from '../../services/reviewService.js';
import { formatINR, formatMonthlyRent } from '../../utils/formatters.js';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isUser } = useAuth();

  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActiveImageIndex(0);

    Promise.all([propertyService.getPropertyById(id), reviewService.getReviewsByProperty(id)])
      .then(([propData, revData]) => {
        if (!active) return;
        setProperty(propData);
        setReviews(revData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Property could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const galleryImages =
    Array.isArray(property?.images) && property.images.length > 0
      ? property.images.filter(Boolean)
      : ['/images/properties/hero-apartment.jpg'];

  useEffect(() => {
    if (galleryImages.length <= 1 || !isAutoPlaying || isGalleryHovered) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [galleryImages.length, isAutoPlaying, isGalleryHovered]);

  const handleOpenRequestModal = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setRequestModalOpen(true);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-8 w-40 skeleton" />
        <div className="aspect-[16/9] max-h-[460px] w-full skeleton" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 skeleton" />
          <div className="h-64 skeleton" />
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="surface-card rounded-2xl p-10 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white">
            Property Unavailable
          </h1>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
            {error || 'This residence could not be found.'}
          </p>
          <Link to="/properties" className="btn-primary">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const safeImageIndex = activeImageIndex % galleryImages.length;
  const isAvailable = property.availabilityStatus === 'AVAILABLE';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/properties"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white"
        >
          <ArrowLeft size={16} />
          <span>Back to Explore Properties</span>
        </Link>

        <WishlistButton
          propertyId={property.id}
          propertyTitle={property.title}
          showLabel
        />
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div
          onMouseEnter={() => setIsGalleryHovered(true)}
          onMouseLeave={() => setIsGalleryHovered(false)}
          className="relative lg:col-span-9 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 aspect-[16/9] max-h-[480px] bg-black/5 dark:bg-white/5"
        >
          {galleryImages.map((imgSrc, idx) => (
            <PropertyImage
              key={`gallery-main-${idx}`}
              src={imgSrc}
              alt={`${property.title} photo ${idx + 1}`}
              fallbackTitle={property.title}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
                idx === safeImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          ))}

          {galleryImages.length > 1 && (
            <>
              <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-1 max-w-[180px]">
                  {galleryImages.map((_, idx) => (
                    <button
                      key={`gallery-bar-${idx}`}
                      type="button"
                      aria-label={`Jump to photo ${idx + 1}`}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`h-1.5 flex-1 rounded-sm transition-all duration-300 cursor-pointer ${
                        idx === safeImageIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-xs font-mono tabular-nums text-white border border-white/15">
                    {safeImageIndex + 1} / {galleryImages.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-xs font-medium text-white border border-white/15 hover:bg-black/80 cursor-pointer transition-colors"
                  >
                    {isAutoPlaying ? <Pause size={13} /> : <Play size={13} />}
                    <span>{isAutoPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setActiveImageIndex(
                    (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-xl bg-black/55 backdrop-blur-md text-white border border-white/15 hover:bg-black/80 cursor-pointer transition-colors"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setActiveImageIndex((prev) => (prev + 1) % galleryImages.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-xl bg-black/55 backdrop-blur-md text-white border border-white/15 hover:bg-black/80 cursor-pointer transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>

        <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3 lg:max-h-[480px] lg:overflow-y-auto pr-0.5">
          {galleryImages.map((imgSrc, index) => (
            <button
              key={`${index}-${imgSrc.slice(0, 32)}`}
              type="button"
              onClick={() => setActiveImageIndex(index)}
              className={`rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer aspect-[4/3] lg:min-h-[140px] ${
                index === safeImageIndex
                  ? 'border-[#2563EB] dark:border-[#3B82F6]'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <PropertyImage
                src={imgSrc}
                alt={`${property.title} view ${index + 1}`}
                fallbackTitle={property.title}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#4B5563] dark:text-[#A3A3A3] font-medium">
                {property.propertyType} · {property.furnishingStatus} · {property.city}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                {isAvailable ? (
                  <>
                    <CheckCircle2 size={15} className="text-[#10B981]" />
                    <span className="text-[#10B981]">Available for Rent</span>
                  </>
                ) : (
                  <>
                    <Clock size={15} className="text-[#F59E0B]" />
                    <span className="text-[#F59E0B]">Currently Rented</span>
                  </>
                )}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] dark:text-white">
                {property.title}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-start gap-2 text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                  <MapPin size={16} className="shrink-0 mt-0.5 text-[#2563EB] dark:text-[#3B82F6]" />
                  <span>{property.address}</span>
                </p>
                <a
                  href="#location-neighborhood"
                  className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
                >
                  Explore Map &amp; Nearby Places →
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-black/10 dark:border-white/10">
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">Bedrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                  <BedDouble size={15} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Commercial'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">Bathrooms</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                  <Bath size={15} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  {property.bathrooms}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">Carpet Area</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                  <Maximize2 size={15} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  {property.areaSqFt} sq.ft
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">Available From</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold font-mono tabular-nums">
                  <Calendar size={15} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  {property.availableFrom}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-2">
              <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
                About This Property
              </h2>
              <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] leading-relaxed">
                {property.description}
              </p>
            </div>
          </section>

          <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
              Utilities & Rental Essentials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-xl border border-black/10 dark:border-white/10 space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#737373]">
                  <Car size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  Parking Availability
                </p>
                <p className="font-semibold text-[#101828] dark:text-white">
                  {property.parkingAvailability}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-black/10 dark:border-white/10 space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#737373]">
                  <Droplets size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  Water Supply
                </p>
                <p className="font-semibold text-[#101828] dark:text-white">
                  {property.waterSupply}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-black/10 dark:border-white/10 space-y-1">
                <p className="flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#737373]">
                  <Zap size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
                  Electricity & Backup
                </p>
                <p className="font-semibold text-[#101828] dark:text-white">
                  {property.electricityAvailability}
                </p>
              </div>
            </div>

            {Array.isArray(property.amenities) && property.amenities.length > 0 && (
              <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-3">
                <h3 className="text-sm font-semibold text-[#101828] dark:text-white">Amenities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 text-[#4B5563] dark:text-[#A3A3A3]"
                    >
                      <Check size={14} className="text-[#10B981] shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(property.tenantPreferences) && property.tenantPreferences.length > 0 && (
              <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-2">
                <h3 className="text-sm font-semibold text-[#101828] dark:text-white">
                  Preferred Tenants & Highlights
                </h3>
                <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                  {property.tenantPreferences.join(' · ')}
                </p>
              </div>
            )}
          </section>

          <PropertyNeighborhoodMap property={property} />

          <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
                Resident Reviews ({reviews.length})
              </h2>
              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-[#F59E0B]">
                  <Star size={14} className="fill-current" />
                  {(
                    reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
                  ).toFixed(1)}
                  /5 average
                </span>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                No resident reviews yet for this property. Be the first to share your experience.
              </p>
            ) : (
              <div className="divide-y divide-black/10 dark:divide-white/10">
                {reviews.map((review) => (
                  <div key={review.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-[#101828] dark:text-white">
                        {review.userName}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#F59E0B]">
                        <Star size={13} className="fill-current" />
                        {review.rating}/5 · {review.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {isAuthenticated && isUser ? (
              <ReviewForm
                propertyId={property.id}
                user={user}
                onReviewAdded={(created) => setReviews((prev) => [created, ...prev])}
              />
            ) : !isAuthenticated ? (
              <div className="pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-4">
                <p className="text-xs text-[#6B7280] dark:text-[#737373]">
                  Want to leave a review for this residence?
                </p>
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline whitespace-nowrap"
                >
                  Login to Review
                </Link>
              </div>
            ) : null}
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs text-[#6B7280] dark:text-[#737373]">Monthly Rent</p>
              <p className="font-mono text-3xl font-bold tabular-nums text-[#101828] dark:text-white mt-0.5">
                {formatMonthlyRent(property.monthlyRent)}
              </p>
            </div>

            <div className="space-y-2.5 text-sm border-y border-black/10 dark:border-white/10 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#4B5563] dark:text-[#A3A3A3]">Security Deposit</span>
                <span className="font-mono font-semibold tabular-nums text-[#101828] dark:text-white">
                  {formatINR(property.securityDeposit)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#4B5563] dark:text-[#A3A3A3]">Maintenance</span>
                <span className="font-mono font-semibold tabular-nums text-[#101828] dark:text-white">
                  {property.maintenanceCharges > 0
                    ? `${formatINR(property.maintenanceCharges)}/mo`
                    : 'Included'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#4B5563] dark:text-[#A3A3A3]">Furnishing</span>
                <span className="font-semibold text-[#101828] dark:text-white">
                  {property.furnishingStatus}
                </span>
              </div>
            </div>

            {isAvailable ? (
              isAuthenticated && !isUser ? (
                <p className="text-xs text-[#6B7280] dark:text-[#A3A3A3]">
                  Signed in as Administrator. Switch to a Resident account to submit rental requests.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenRequestModal}
                  className="btn-primary w-full"
                >
                  {isAuthenticated ? 'Request Rental' : 'Login to Request Rental'}
                </button>
              )
            ) : (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-400">
                This property is currently rented and not accepting new requests.
              </div>
            )}

            <div className="pt-2 space-y-2.5 text-sm">
              <p className="text-xs font-semibold text-[#6B7280] dark:text-[#737373]">
                Owner / Contact Information
              </p>
              <p className="flex items-center gap-2 text-[#101828] dark:text-white font-medium">
                <User size={15} className="text-[#2563EB] dark:text-[#3B82F6]" />
                {property.ownerName}
              </p>
              <p className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#4B5563] dark:text-[#A3A3A3]">
                <Phone size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
                +91 {property.ownerPhone}
              </p>
              <p className="flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#A3A3A3]">
                <Mail size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
                {property.ownerEmail}
              </p>
            </div>
          </div>
        </aside>
      </div>

      <RentalRequestModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        property={property}
        user={user}
      />
    </div>
  );
}
