import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Home,
  Loader2,
  MapPin,
  Star,
  TrainFront,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import {
  GOOGLE_MAPS_ATTRIBUTION_IDS,
  NEIGHBORHOOD_CATEGORIES,
  RENTEASE_MAP_ID,
  estimateTravelLabel,
  fetchNeighborhoodHighlights,
  formatDistanceMeters,
  resolvePropertyCoords,
} from '../../utils/mapsHelpers.js';
import { HAS_GOOGLE_MAPS_KEY } from './GoogleMapsProvider.jsx';

const CATEGORY_ICONS = {
  transit: TrainFront,
  schools: GraduationCap,
  it_parks: Building2,
  hospitals: HeartPulse,
};

function HighlightPin({ place, category, isSelected, onSelect }) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const handleClick = useCallback(() => {
    if (marker) {
      onSelect(place, marker);
    }
  }, [marker, onSelect, place]);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: place.lat, lng: place.lng }}
      title={place.name}
      zIndex={isSelected ? 950 : 120}
      onClick={handleClick}
    >
      <Pin
        background={category.color}
        borderColor={category.borderColor}
        glyphColor={category.glyphColor}
        scale={isSelected ? 1.2 : 0.95}
      />
    </AdvancedMarker>
  );
}

function PropertyHomeMarker({ property, coords, onSelect }) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const handleClick = useCallback(() => {
    if (marker) {
      onSelect(marker);
    }
  }, [marker, onSelect]);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: coords.lat, lng: coords.lng }}
      title={property.title}
      zIndex={1000}
      onClick={handleClick}
    >
      <div className="flex flex-col items-center cursor-pointer">
        <div className="px-2.5 py-1.5 rounded-xl bg-[#2563EB] text-white border-2 border-white dark:border-black shadow-lg inline-flex items-center gap-1.5">
          <Home size={14} />
          <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">
            Residence
          </span>
        </div>
        <span className="w-2.5 h-2.5 rotate-45 -mt-1.5 bg-[#2563EB] border-r-2 border-b-2 border-white dark:border-black" />
      </div>
    </AdvancedMarker>
  );
}

function MapViewportSync({ center, selectedPlace }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !center) return;
    map.panTo({ lat: center.lat, lng: center.lng });
  }, [map, center]);

  useEffect(() => {
    if (!map || !selectedPlace) return;
    map.panTo({ lat: selectedPlace.lat, lng: selectedPlace.lng });
    const zoom = map.getZoom() || 14;
    if (zoom < 14) map.setZoom(14);
  }, [map, selectedPlace]);

  return null;
}

function NeighborhoodMapInner({ property }) {
  const { theme } = useTheme();
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const geometryLib = useMapsLibrary('geometry');
  const coreLib = useMapsLibrary('core');

  const [propertyCoords, setPropertyCoords] = useState(null);
  const [highlightsByCat, setHighlightsByCat] = useState({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [loadingHighlights, setLoadingHighlights] = useState(false);

  const [selectedPlace, setSelectedPlace] = useState(null);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [homeInfoOpen, setHomeInfoOpen] = useState(false);
  const [homeMarker, setHomeMarker] = useState(null);

  useEffect(() => {
    if (!placesLib || !property) return undefined;
    let active = true;
    setLoadingLocation(true);
    setSelectedPlace(null);
    setSelectedMarker(null);
    setHomeInfoOpen(false);

    resolvePropertyCoords(placesLib, property)
      .then((coords) => {
        if (!active) return;
        setPropertyCoords(coords);
      })
      .catch(() => {
        if (!active) return;
        setPropertyCoords(null);
      })
      .finally(() => {
        if (active) setLoadingLocation(false);
      });

    return () => {
      active = false;
    };
  }, [placesLib, property]);

  useEffect(() => {
    if (!placesLib || !propertyCoords || !property) return undefined;
    let active = true;
    setLoadingHighlights(true);

    fetchNeighborhoodHighlights({
      placesLib,
      geometryLib,
      coreLib,
      property,
      center: propertyCoords,
    })
      .then((data) => {
        if (active) setHighlightsByCat(data);
      })
      .catch(() => {
        if (active) setHighlightsByCat({});
      })
      .finally(() => {
        if (active) setLoadingHighlights(false);
      });

    return () => {
      active = false;
    };
  }, [placesLib, geometryLib, coreLib, property, propertyCoords]);

  const categoryMap = useMemo(() => {
    const record = {};
    NEIGHBORHOOD_CATEGORIES.forEach((cat) => {
      record[cat.key] = cat;
    });
    return record;
  }, []);

  const visiblePlaces = useMemo(() => {
    if (activeCategory === 'all') {
      return NEIGHBORHOOD_CATEGORIES.flatMap((cat) => highlightsByCat[cat.key] || []);
    }
    return highlightsByCat[activeCategory] || [];
  }, [activeCategory, highlightsByCat]);

  const totalCount = useMemo(
    () =>
      NEIGHBORHOOD_CATEGORIES.reduce(
        (sum, cat) => sum + (highlightsByCat[cat.key]?.length || 0),
        0
      ),
    [highlightsByCat]
  );

  const handleSelectHighlight = useCallback((place, marker = null) => {
    setHomeInfoOpen(false);
    setSelectedPlace(place);
    setSelectedMarker(marker);
  }, []);

  const handleSelectHome = useCallback((marker) => {
    setSelectedPlace(null);
    setSelectedMarker(null);
    setHomeMarker(marker);
    setHomeInfoOpen(true);
  }, []);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <section id="location-neighborhood" className="surface-card rounded-2xl p-6 sm:p-8 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
          Location &amp; Neighborhood Highlights
        </h2>
        <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">
          Map services are temporarily unavailable. Address: {property.address}
        </p>
      </section>
    );
  }

  return (
    <section
      id="location-neighborhood"
      className="surface-card rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Location &amp; Connectivity
          </p>
          <h2 className="font-display text-xl font-bold tracking-tight text-[#101828] dark:text-white">
            Location Map &amp; Neighborhood Highlights
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3] flex items-center gap-1.5">
            <MapPin size={14} className="text-[#2563EB] dark:text-[#3B82F6] shrink-0" />
            <span>{propertyCoords?.formattedAddress || property.address}</span>
          </p>
        </div>

        {propertyCoords?.googleMapsURI && (
          <a
            href={propertyCoords.googleMapsURI}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs whitespace-nowrap shrink-0"
          >
            <span>Open in Google Maps</span>
            <ExternalLink size={14} />
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-[#2563EB] text-white border-[#2563EB]'
              : 'border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <span>All Nearby</span>
          <span className="font-mono tabular-nums opacity-85">({totalCount})</span>
        </button>

        {NEIGHBORHOOD_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.key] || MapPin;
          const count = highlightsByCat[cat.key]?.length || 0;
          const active = activeCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategory(cat.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'text-white border-transparent'
                  : 'border-black/10 dark:border-white/10 text-[#4B5563] dark:text-[#A3A3A3] hover:text-[#111827] dark:hover:text-white'
              }`}
              style={active ? { backgroundColor: cat.color, borderColor: cat.color } : undefined}
            >
              <Icon size={13} style={!active ? { color: cat.color } : undefined} />
              <span>{cat.label}</span>
              <span className="font-mono tabular-nums opacity-85">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 h-[360px] sm:h-[430px] bg-black/5 dark:bg-white/5 relative">
          {!isLoaded || loadingLocation ? (
            <div className="w-full h-full flex items-center justify-center gap-2 text-sm text-[#4B5563] dark:text-[#A3A3A3]">
              <Loader2 size={18} className="animate-spin text-[#2563EB]" />
              <span>Loading neighborhood map...</span>
            </div>
          ) : !propertyCoords ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
              <MapPin size={22} className="text-[#2563EB]" />
              <p className="text-sm font-semibold text-[#101828] dark:text-white">
                Exact coordinates unavailable for this address
              </p>
              <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] max-w-sm">
                {property.address}
              </p>
            </div>
          ) : (
            <GoogleMap
              key={`${property.id}-${theme}`}
              mapId={RENTEASE_MAP_ID}
              colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
              defaultCenter={{ lat: propertyCoords.lat, lng: propertyCoords.lng }}
              defaultZoom={14}
              gestureHandling="greedy"
              streetViewControl={false}
              mapTypeControl={false}
              fullscreenControl
              internalUsageAttributionIds={GOOGLE_MAPS_ATTRIBUTION_IDS}
              style={{ width: '100%', height: '100%' }}
              onClick={() => {
                setSelectedPlace(null);
                setSelectedMarker(null);
                setHomeInfoOpen(false);
              }}
            >
              <MapViewportSync center={propertyCoords} selectedPlace={selectedPlace} />

              <PropertyHomeMarker
                property={property}
                coords={propertyCoords}
                onSelect={handleSelectHome}
              />

              {visiblePlaces.map((place) => (
                <HighlightPin
                  key={`${place.categoryKey}-${place.id}`}
                  place={place}
                  category={categoryMap[place.categoryKey]}
                  isSelected={selectedPlace?.id === place.id}
                  onSelect={handleSelectHighlight}
                />
              ))}

              {homeInfoOpen && homeMarker && (
                <InfoWindow
                  anchor={homeMarker}
                  maxWidth={250}
                  onCloseClick={() => setHomeInfoOpen(false)}
                >
                  <div className="p-1 text-[#101828] space-y-1.5">
                    <p className="text-xs font-bold">{property.title}</p>
                    <p className="text-[11px] text-[#4B5563]">{property.address}</p>
                    {propertyCoords.googleMapsURI && (
                      <a
                        href={propertyCoords.googleMapsURI}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </InfoWindow>
              )}

              {selectedPlace && (
                <InfoWindow
                  anchor={selectedMarker || undefined}
                  position={
                    selectedMarker
                      ? undefined
                      : { lat: selectedPlace.lat, lng: selectedPlace.lng }
                  }
                  maxWidth={260}
                  onCloseClick={() => {
                    setSelectedPlace(null);
                    setSelectedMarker(null);
                  }}
                >
                  <div className="p-1 text-[#101828] space-y-1.5">
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: categoryMap[selectedPlace.categoryKey]?.color }}
                    >
                      {selectedPlace.typeLabel}
                    </p>
                    <p className="text-sm font-bold leading-snug">{selectedPlace.name}</p>
                    {selectedPlace.address && (
                      <p className="text-[11px] text-[#4B5563] line-clamp-2">
                        {selectedPlace.address}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-[#4B5563] pt-0.5">
                      {selectedPlace.distanceMeters !== null && (
                        <span className="font-mono font-semibold text-[#101828] tabular-nums">
                          {formatDistanceMeters(selectedPlace.distanceMeters)} ·{' '}
                          {estimateTravelLabel(selectedPlace.distanceMeters)}
                        </span>
                      )}
                      {selectedPlace.rating !== null && (
                        <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-[#D97706]">
                          ★ {selectedPlace.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    {selectedPlace.googleMapsURI && (
                      <a
                        href={selectedPlace.googleMapsURI}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline pt-0.5"
                      >
                        <span>View on Google Maps</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-3 h-[360px] sm:h-[430px] overflow-y-auto pr-0.5">
          {loadingHighlights || loadingLocation ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-black/10 dark:border-white/10 space-y-2"
                >
                  <div className="h-3 w-20 skeleton" />
                  <div className="h-4 w-3/4 skeleton" />
                </div>
              ))}
            </div>
          ) : visiblePlaces.length === 0 ? (
            <div className="h-full rounded-xl border border-black/10 dark:border-white/10 p-6 flex flex-col items-center justify-center text-center space-y-1.5">
              <p className="text-sm font-semibold text-[#101828] dark:text-white">
                No highlights found nearby
              </p>
              <p className="text-xs text-[#6B7280] dark:text-[#737373]">
                Try switching to All Nearby or another category tab above.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visiblePlaces.map((place) => {
                const cat = categoryMap[place.categoryKey];
                const Icon = CATEGORY_ICONS[place.categoryKey] || MapPin;
                const isSelected = selectedPlace?.id === place.id;

                return (
                  <button
                    key={`${place.categoryKey}-${place.id}`}
                    type="button"
                    onClick={() => handleSelectHighlight(place, null)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/5 dark:border-[#3B82F6] dark:bg-[#3B82F6]/10'
                        : 'border-black/10 dark:border-white/10 hover:border-[#2563EB]/40 dark:hover:border-[#3B82F6]/40'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5"
                        style={{ backgroundColor: cat?.color || '#2563EB' }}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-[#101828] dark:text-white truncate">
                          {place.name}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A3A3A3] truncate">
                          {place.typeLabel}
                          {place.rating !== null ? ` · ★ ${place.rating.toFixed(1)}` : ''}
                        </p>
                        {place.address && (
                          <p className="text-[11px] text-[#6B7280] dark:text-[#737373] truncate">
                            {place.address}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      {place.distanceMeters !== null && (
                        <>
                          <p className="font-mono text-xs font-bold tabular-nums text-[#101828] dark:text-white">
                            {formatDistanceMeters(place.distanceMeters)}
                          </p>
                          <p className="text-[10px] text-[#6B7280] dark:text-[#737373] whitespace-nowrap">
                            {estimateTravelLabel(place.distanceMeters)}
                          </p>
                        </>
                      )}
                      {place.rating !== null && place.distanceMeters === null && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-mono text-[#F59E0B]">
                          <Star size={11} className="fill-current" />
                          {place.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function PropertyNeighborhoodMap({ property }) {
  if (!HAS_GOOGLE_MAPS_KEY) {
    return (
      <section
        id="location-neighborhood"
        className="surface-card rounded-2xl p-6 sm:p-8 space-y-3"
      >
        <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white">
          Location Map &amp; Neighborhood Highlights
        </h2>
        <p className="text-sm text-[#4B5563] dark:text-[#A3A3A3]">{property.address}</p>
        <p className="text-xs text-[#6B7280] dark:text-[#737373]">
          Enable Google Maps in AI Studio settings to explore nearby metro/bus stations, schools,
          IT parks, and hospitals on an interactive map.
        </p>
      </section>
    );
  }

  return <NeighborhoodMapInner property={property} />;
}
