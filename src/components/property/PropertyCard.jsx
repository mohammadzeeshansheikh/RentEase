import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bath, BedDouble, CheckCircle2, Clock, Maximize2 } from 'lucide-react';
import PropertyImage from '../common/PropertyImage.jsx';
import { formatMonthlyRent } from '../../utils/formatters.js';

function getCardIntervalMs(propertyId) {
  const str = String(propertyId || '0');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 1000;
  }
  return 3400 + (hash % 4) * 450;
}

export default function PropertyCard({ property, viewMode = 'grid', actionSlot = null }) {
  const isAvailable = property.availabilityStatus === 'AVAILABLE';
  const isList = viewMode === 'list';

  const images = useMemo(() => {
    if (Array.isArray(property.images) && property.images.length > 0) {
      return property.images.filter(Boolean);
    }
    if (property.image) {
      return [property.image];
    }
    return ['/images/properties/hero-apartment.jpg'];
  }, [property.images, property.image]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [property.id, images.length]);

  useEffect(() => {
    if (images.length <= 1 || isPaused) {
      return undefined;
    }
    const intervalMs = getCardIntervalMs(property.id);
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [images.length, isPaused, property.id]);

  const safeIndex = activeIndex % images.length;

  return (
    <article
      className={`group glass-card property-card-hover rounded-2xl overflow-hidden flex ${
        isList ? 'flex-col md:flex-row' : 'flex-col justify-between'
      }`}
    >
      <Link
        to={`/properties/${property.id}`}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className={`block relative overflow-hidden shrink-0 ${
          isList ? 'aspect-[4/3] md:aspect-auto md:w-72 lg:w-80' : 'aspect-[4/3]'
        }`}
      >
        <div className="relative w-full h-full">
          {images.map((imgSrc, idx) => (
            <PropertyImage
              key={`${property.id}-img-${idx}`}
              src={imgSrc}
              alt={`${property.title}${images.length > 1 ? ` photo ${idx + 1}` : ''}`}
              fallbackTitle={property.title}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-105 ${
                idx === safeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          ))}
        </div>

        <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />

        {images.length > 1 && (
          <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1 flex-1 max-w-[120px]">
              {images.map((_, idx) => (
                <button
                  key={`${property.id}-dot-${idx}`}
                  type="button"
                  aria-label={`Show photo ${idx + 1} of ${images.length}`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  className={`pointer-events-auto h-1 flex-1 rounded-sm transition-all duration-300 cursor-pointer ${
                    idx === safeIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
            <span className="px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-sm text-[10px] font-mono tabular-nums text-white">
              {safeIndex + 1}/{images.length}
            </span>
          </div>
        )}

        <div className="absolute bottom-3 left-4 right-4 z-30 flex items-center justify-between gap-2 text-xs text-white">
          <span className="font-medium truncate">
            {property.city} · {property.locality}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold shrink-0">
            {isAvailable ? (
              <>
                <CheckCircle2 size={13} className="text-[#10B981]" />
                <span>Available</span>
              </>
            ) : (
              <>
                <Clock size={13} className="text-[#F59E0B]" />
                <span>Rented</span>
              </>
            )}
          </span>
        </div>
      </Link>

      <div className="flex-1 flex flex-col justify-between">
        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#A3A3A3]">
            <span className="truncate">
              {property.propertyType} · {property.furnishingStatus}
            </span>
            {actionSlot}
          </div>

          <Link to={`/properties/${property.id}`} className="block">
            <h3 className="font-display text-lg font-semibold text-[#101828] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#3B82F6] transition-colors line-clamp-2">
              {property.title}
            </h3>
          </Link>

          {isList && (
            <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] line-clamp-2 leading-relaxed">
              {property.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5563] dark:text-[#A3A3A3] pt-1">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <BedDouble size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
              {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Commercial'}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Bath size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
              {property.bathrooms} Bath
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Maximize2 size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
              {property.areaSqFt} sq.ft
            </span>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#6B7280] dark:text-[#737373]">Monthly Rent</p>
            <p className="font-mono text-base font-semibold tabular-nums text-[#101828] dark:text-white">
              {formatMonthlyRent(property.monthlyRent)}
            </p>
          </div>

          <Link
            to={`/properties/${property.id}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline whitespace-nowrap shrink-0"
          >
            <span>View Details</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
