import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ArrowUpRight, BedDouble, Loader2, MapPin, Maximize2 } from 'lucide-react';
import PropertyImage from '../common/PropertyImage.jsx';
import WishlistButton from '../common/WishlistButton.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { formatMonthlyRent } from '../../utils/formatters.js';
import {
  GOOGLE_MAPS_ATTRIBUTION_IDS,
  RENTEASE_MAP_ID,
  formatShortINR,
  getCachedPropertyCoords,
  resolvePropertyCoords,
} from '../../utils/mapsHelpers.js';
import { HAS_GOOGLE_MAPS_KEY } from './GoogleMapsProvider.jsx';

const INDIA_DEFAULT_CENTER = { lat: 21.1458, lng: 79.0882 };

function PropertyPinMarker({
  property,
  coords,
  isSelected,
  isHovered,
  zIndex,
  onSelect,
  onHover,
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const handleClick = useCallback(() => {
    if (marker) {
      onSelect(property, marker, coords);
    }
  }, [marker, onSelect, property, coords]);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: coords.lat, lng: coords.lng }}
      title={property.title}
      zIndex={zIndex}
      onClick={handleClick}
      onMouseEnter={() => onHover(property.id)}
      onMouseLeave={() => onHover(null)}
    >
      <div
        className={`relative flex flex-col items-center cursor-pointer transition-transform duration-150 ${
          isSelected || isHovered ? 'scale-110' : 'hover:scale-105'
        }`}
      >
        <span
          className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold tabular-nums shadow-md border whitespace-nowrap ${
            isSelected
              ? 'bg-[#2563EB] text-white border-white dark:border-black'
              : isHovered
                ? 'bg-[#101828] text-white border-white/80 dark:bg-white dark:text-black'
                : 'bg-white text-[#101828] border-black/15 dark:bg-[#111828] dark:text-white dark:border-white/25'
          }`}
        >
          {formatShortINR(property.monthlyRent)}
        </span>
        <span
          className={`w-2 h-2 rotate-45 -mt-1 border-r border-b ${
            isSelected
              ? 'bg-[#2563EB] border-white dark:border-black'
              : isHovered
                ? 'bg-[#101828] border-white/80 dark:bg-white'
                : 'bg-white border-black/15 dark:bg-[#111828] dark:border-white/25'
          }`}
        />
      </div>
    </AdvancedMarker>
  );
}

function ExploreMapController({
  mappedItems,
  selectedId,
  coordsById,
  hasFittedRef,
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  const coordsSignature = useMemo(
    () => mappedItems.map((p) => `${p.id}:${coordsById[p.id]?.lat.toFixed(3)}`).join('|'),
    [mappedItems, coordsById]
  );

  useEffect(() => {
    if (!map || !coreLib?.LatLngBounds || mappedItems.length === 0) return;

    if (mappedItems.length === 1) {
      const only = coordsById[mappedItems[0].id];
      if (only) {
        map.panTo({ lat: only.lat, lng: only.lng });
        map.setZoom(14);
      }
      return;
    }

    const bounds = new coreLib.LatLngBounds();
    mappedItems.forEach((prop) => {
      const c = coordsById[prop.id];
      if (c) bounds.extend({ lat: c.lat, lng: c.lng });
    });
    map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });
    hasFittedRef.current = coordsSignature;
  }, [map, coreLib, coordsSignature, mappedItems, coordsById, hasFittedRef]);

  useEffect(() => {
    if (!map || !selectedId) return;
    const c = coordsById[selectedId];
    if (c) {
      map.panTo({ lat: c.lat, lng: c.lng });
    }
  }, [map, selectedId, coordsById]);

  return null;
}

function ExploreMapCanvas({ properties }) {
  const { theme } = useTheme();
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  const [coordsById, setCoordsById] = useState(() => {
    const initial = {};
    properties.forEach((prop) => {
      const cached = getCachedPropertyCoords(prop);
      if (cached) initial[prop.id] = cached;
    });
    return initial;
  });
  const [resolving, setResolving] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const hasFittedRef = useRef('');

  useEffect(() => {
    if (!placesLib || properties.length === 0) return undefined;
    let active = true;

    const missing = properties.filter((p) => !coordsById[p.id] && !getCachedPropertyCoords(p));

    const cachedUpdates = {};
    properties.forEach((p) => {
      if (!coordsById[p.id]) {
        const hit = getCachedPropertyCoords(p);
        if (hit) cachedUpdates[p.id] = hit;
      }
    });
    if (Object.keys(cachedUpdates).length > 0) {
      setCoordsById((prev) => ({ ...prev, ...cachedUpdates }));
    }

    if (missing.length === 0) {
      setResolving(false);
      return undefined;
    }

    setResolving(true);

    (async () => {
      for (const prop of missing) {
        if (!active) break;
        try {
          const resolved = await resolvePropertyCoords(placesLib, prop);
          if (active && resolved) {
            setCoordsById((prev) => ({ ...prev, [prop.id]: resolved }));
          }
        } catch {
          break;
        }
      }
      if (active) setResolving(false);
    })();

    return () => {
      active = false;
    };
  }, [placesLib, properties]);

  const mappedItems = useMemo(
    () =>
      properties
        .filter((prop) => Boolean(coordsById[prop.id]))
        .sort((a, b) => (coordsById[b.id]?.lat ?? 0) - (coordsById[a.id]?.lat ?? 0)),
    [properties, coordsById]
  );

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedId) || null,
    [properties, selectedId]
  );

  const handleMarkerSelect = useCallback((property, marker) => {
    setSelectedId(property.id);
    setSelectedMarker(marker);
  }, []);

  const handleCardSelect = useCallback(
    (property) => {
      setSelectedId(property.id);
      if (!coordsById[property.id]) return;
      setSelectedMarker(null);
    },
    [coordsById]
  );

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center space-y-2">
        <p className="font-display text-base font-semibold text-[#101828] dark:text-white">
          Unable to load interactive Google Map right now
        </p>
        <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
          Switch back to Grid or List view to continue browsing properties, or refresh after checking network connectivity.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 xl:col-span-8 surface-card rounded-2xl overflow-hidden border border-black/10 dark:border-white/10">
        <div className="px-4 py-2.5 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#101828] dark:text-white tabular-nums">
            <MapPin size={14} className="text-[#2563EB] dark:text-[#3B82F6]" />
            <span>
              {mappedItems.length} of {properties.length}{' '}
              {properties.length === 1 ? 'listing' : 'listings'} mapped
            </span>
          </span>
          {resolving ? (
            <span className="inline-flex items-center gap-1.5 text-[#6B7280] dark:text-[#A3A3A3]">
              <Loader2 size={13} className="animate-spin" />
              <span>Locating addresses...</span>
            </span>
          ) : (
            <span className="text-[#6B7280] dark:text-[#737373]">
              Click any price pin to preview home details
            </span>
          )}
        </div>

        <div className="relative w-full h-[420px] sm:h-[520px] lg:h-[620px] bg-black/5 dark:bg-white/5">
          {!isLoaded ? (
            <div className="w-full h-full flex items-center justify-center text-sm text-[#4B5563] dark:text-[#A3A3A3] gap-2">
              <Loader2 size={18} className="animate-spin text-[#2563EB]" />
              <span>Loading interactive map...</span>
            </div>
          ) : (
            <GoogleMap
              key={theme}
              mapId={RENTEASE_MAP_ID}
              colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
              defaultCenter={INDIA_DEFAULT_CENTER}
              defaultZoom={5}
              gestureHandling="greedy"
              streetViewControl={false}
              mapTypeControl={false}
              fullscreenControl
              internalUsageAttributionIds={GOOGLE_MAPS_ATTRIBUTION_IDS}
              style={{ width: '100%', height: '100%' }}
              onClick={() => {
                setSelectedId(null);
                setSelectedMarker(null);
              }}
            >
              <ExploreMapController
                mappedItems={mappedItems}
                selectedId={selectedId}
                coordsById={coordsById}
                hasFittedRef={hasFittedRef}
              />

              {mappedItems.map((property, index) => {
                const coords = coordsById[property.id];
                const isSelected = selectedId === property.id;
                const isHovered = hoveredId === property.id;
                let zIndex = index + 1;
                if (isHovered) zIndex = 900;
                if (isSelected) zIndex = 1000;

                return (
                  <PropertyPinMarker
                    key={property.id}
                    property={property}
                    coords={coords}
                    isSelected={isSelected}
                    isHovered={isHovered}
                    zIndex={zIndex}
                    onSelect={handleMarkerSelect}
                    onHover={setHoveredId}
                  />
                );
              })}

              {selectedProperty &&
                (selectedMarker || coordsById[selectedProperty.id]) && (
                  <InfoWindow
                    anchor={selectedMarker || undefined}
                    position={
                      selectedMarker
                        ? undefined
                        : {
                            lat: coordsById[selectedProperty.id].lat,
                            lng: coordsById[selectedProperty.id].lng,
                          }
                    }
                    maxWidth={270}
                    onCloseClick={() => {
                      setSelectedId(null);
                      setSelectedMarker(null);
                    }}
                  >
                    <div className="p-1 text-[#101828] space-y-2 max-w-[240px]">
                      <div className="aspect-[16/9] w-full rounded-lg overflow-hidden bg-black/5">
                        <PropertyImage
                          src={selectedProperty.images?.[0]}
                          alt={selectedProperty.title}
                          fallbackTitle={selectedProperty.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-[#2563EB]">
                          {selectedProperty.locality} · {selectedProperty.city}
                        </p>
                        <h3 className="text-sm font-bold leading-snug line-clamp-2 mt-0.5">
                          {selectedProperty.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4B5563] border-t border-black/10 pt-1.5">
                        <span className="font-mono font-bold text-[#101828] tabular-nums">
                          {formatMonthlyRent(selectedProperty.monthlyRent)}
                        </span>
                        <span className="tabular-nums">
                          {selectedProperty.bedrooms > 0
                            ? `${selectedProperty.bedrooms} BHK`
                            : 'Commercial'}{' '}
                          · {selectedProperty.areaSqFt} sq.ft
                        </span>
                      </div>
                      <Link
                        to={`/properties/${selectedProperty.id}`}
                        className="inline-flex items-center justify-center gap-1 w-full px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
                      >
                        <span>View Details</span>
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </InfoWindow>
                )}
            </GoogleMap>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 xl:col-span-4 space-y-3 lg:max-h-[668px] lg:overflow-y-auto pr-0.5">
        {properties.map((property) => {
          const isSelected = selectedId === property.id;
          const isMapped = Boolean(coordsById[property.id]);

          return (
            <div
              key={property.id}
              onMouseEnter={() => setHoveredId(property.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => handleCardSelect(property)}
              className={`glass-card rounded-2xl p-3.5 transition-all cursor-pointer flex gap-3.5 ${
                isSelected
                  ? 'border-[#2563EB] dark:border-[#3B82F6] ring-1 ring-[#2563EB]/30'
                  : 'hover:border-[#2563EB]/40 dark:hover:border-[#3B82F6]/40'
              }`}
            >
              <Link
                to={`/properties/${property.id}`}
                onClick={(e) => e.stopPropagation()}
                className="w-24 h-24 rounded-xl overflow-hidden shrink-0"
              >
                <PropertyImage
                  src={property.images?.[0]}
                  alt={property.title}
                  fallbackTitle={property.title}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA] truncate">
                      {property.city} · {property.locality}
                    </p>
                    <Link
                      to={`/properties/${property.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-display text-sm font-semibold text-[#101828] dark:text-white hover:text-[#2563EB] dark:hover:text-[#3B82F6] line-clamp-1"
                    >
                      {property.title}
                    </Link>
                  </div>
                  <WishlistButton propertyId={property.id} propertyTitle={property.title} />
                </div>

                <div className="flex items-center gap-3 text-[11px] text-[#6B7280] dark:text-[#A3A3A3] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <BedDouble size={12} className="text-[#2563EB] dark:text-[#3B82F6]" />
                    {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Commercial'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Maximize2 size={12} className="text-[#2563EB] dark:text-[#3B82F6]" />
                    {property.areaSqFt} sq.ft
                  </span>
                  {!isMapped && !resolving && (
                    <span className="text-amber-600 dark:text-amber-400">Approx. area</span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/10 dark:border-white/10">
                  <span className="font-mono text-sm font-bold tabular-nums text-[#101828] dark:text-white">
                    {formatMonthlyRent(property.monthlyRent)}
                  </span>
                  <Link
                    to={`/properties/${property.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6] hover:underline whitespace-nowrap"
                  >
                    <span>Details</span>
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ExplorePropertiesMap({ properties }) {
  if (!HAS_GOOGLE_MAPS_KEY) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center space-y-2">
        <MapPin size={22} className="mx-auto text-[#2563EB]" />
        <p className="font-display text-base font-semibold text-[#101828] dark:text-white">
          Google Maps API key not configured
        </p>
        <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
          Enable Google Maps in AI Studio settings to view interactive property pins on the map.
        </p>
      </div>
    );
  }

  return <ExploreMapCanvas properties={properties} />;
}
