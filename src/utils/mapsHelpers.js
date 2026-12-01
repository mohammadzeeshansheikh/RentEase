export const GOOGLE_MAPS_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
export const RENTEASE_MAP_ID = 'DEMO_MAP_ID';

const GEO_CACHE_STORAGE_KEY = 'rentease_geo_cache_v1';
const NEARBY_CACHE_STORAGE_KEY = 'rentease_nearby_cache_v1';
const GEO_TTL_MS = 7 * 24 * 60 * 60 * 1000; // Strictly under 30-day ToS cache limit
const NEARBY_TTL_MS = 24 * 60 * 60 * 1000;

const memoryGeoCache = {};
const memoryNearbyCache = {};

export const NEIGHBORHOOD_CATEGORIES = [
  {
    key: 'transit',
    label: 'Metro & Bus',
    shortLabel: 'Transit',
    includedTypes: [
      'subway_station',
      'train_station',
      'light_rail_station',
      'bus_station',
      'transit_station',
    ],
    textFallback: 'metro station bus stop transit station',
    color: '#2563EB',
    borderColor: '#1D4ED8',
    glyphColor: '#FFFFFF',
  },
  {
    key: 'schools',
    label: 'Schools',
    shortLabel: 'Schools',
    includedTypes: ['school', 'primary_school', 'secondary_school', 'university'],
    textFallback: 'school college university',
    color: '#10B981',
    borderColor: '#047857',
    glyphColor: '#FFFFFF',
  },
  {
    key: 'it_parks',
    label: 'IT Parks',
    shortLabel: 'IT Parks',
    includedTypes: ['business_center', 'corporate_office', 'coworking_space'],
    textFallback: 'IT park tech park business park software park',
    color: '#7C3AED',
    borderColor: '#5B21B6',
    glyphColor: '#FFFFFF',
  },
  {
    key: 'hospitals',
    label: 'Hospitals',
    shortLabel: 'Hospitals',
    includedTypes: ['hospital', 'general_hospital', 'medical_center'],
    textFallback: 'hospital multi specialty medical center',
    color: '#EF4444',
    borderColor: '#B91C1C',
    glyphColor: '#FFFFFF',
  },
];

export function notifyQuotaIfExceeded(err) {
  const status = err?.status || err?.code || err?.response?.status;
  const msg = String(err?.message || err || '');
  if (
    status === 429 ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError')
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return true;
  }
  return false;
}

function readJsonStorage(storage, key) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeJsonStorage(storage, key, obj) {
  try {
    storage.setItem(key, JSON.stringify(obj));
  } catch {
    // Ignore storage quota errors
  }
}

function makeGeoCacheKey(property) {
  return `${property.id || ''}::${property.address || ''}::${property.city || ''}`;
}

export function getCachedPropertyCoords(property) {
  if (!property) return null;
  const key = makeGeoCacheKey(property);
  const now = Date.now();
  const mem = memoryGeoCache[key];
  if (mem && now - mem.cachedAt < GEO_TTL_MS) {
    return mem;
  }
  const stored = readJsonStorage(localStorage, GEO_CACHE_STORAGE_KEY);
  const entry = stored[key];
  if (entry && typeof entry.lat === 'number' && typeof entry.lng === 'number' && now - entry.cachedAt < GEO_TTL_MS) {
    memoryGeoCache[key] = entry;
    return entry;
  }
  return null;
}

function saveCachedPropertyCoords(property, data) {
  const key = makeGeoCacheKey(property);
  const entry = {
    lat: data.lat,
    lng: data.lng,
    formattedAddress: data.formattedAddress || property.address || '',
    googleMapsURI: data.googleMapsURI || '',
    cachedAt: Date.now(),
  };
  memoryGeoCache[key] = entry;
  const stored = readJsonStorage(localStorage, GEO_CACHE_STORAGE_KEY);
  stored[key] = entry;
  writeJsonStorage(localStorage, GEO_CACHE_STORAGE_KEY, stored);
  return entry;
}

function extractLatLng(location) {
  if (!location) return null;
  const lat = typeof location.lat === 'function' ? location.lat() : Number(location.lat);
  const lng = typeof location.lng === 'function' ? location.lng() : Number(location.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

export async function resolvePropertyCoords(placesLib, property) {
  if (!placesLib?.Place || !property) return null;

  const cached = getCachedPropertyCoords(property);
  if (cached) return cached;

  const queries = [
    property.address,
    `${property.locality ? `${property.locality}, ` : ''}${property.city}, India`,
  ].filter(Boolean);

  for (const textQuery of queries) {
    try {
      const { places } = await placesLib.Place.searchByText({
        textQuery,
        fields: ['id', 'displayName', 'location', 'formattedAddress', 'googleMapsURI'],
        maxResultCount: 1,
        language: 'en',
        region: 'in',
        internalUsageAttributionIds: GOOGLE_MAPS_ATTRIBUTION_IDS,
      });

      const match = places?.[0];
      const coords = extractLatLng(match?.location);
      if (coords) {
        return saveCachedPropertyCoords(property, {
          ...coords,
          formattedAddress: match?.formattedAddress || property.address,
          googleMapsURI: match?.googleMapsURI || '',
        });
      }
    } catch (err) {
      if (notifyQuotaIfExceeded(err)) {
        throw err;
      }
    }
  }

  return null;
}

export function formatDistanceMeters(meters) {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (meters < 1000) {
    return `${Math.round(meters / 10) * 10} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function estimateTravelLabel(meters) {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (meters <= 1200) {
    const walkMins = Math.max(2, Math.round(meters / 75));
    return `${walkMins} min walk`;
  }
  const driveMins = Math.max(3, Math.round(meters / 420));
  return `${driveMins} min drive`;
}

export async function fetchNeighborhoodHighlights({
  placesLib,
  geometryLib,
  coreLib,
  property,
  center,
}) {
  if (!placesLib?.Place || !center) return {};

  const cacheKey = `${property.id}::${center.lat.toFixed(4)},${center.lng.toFixed(4)}`;
  const now = Date.now();
  const mem = memoryNearbyCache[cacheKey];
  if (mem && now - mem.cachedAt < NEARBY_TTL_MS) {
    return mem.data;
  }

  const stored = readJsonStorage(sessionStorage, NEARBY_CACHE_STORAGE_KEY);
  const sessionEntry = stored[cacheKey];
  if (sessionEntry && now - sessionEntry.cachedAt < NEARBY_TTL_MS) {
    memoryNearbyCache[cacheKey] = sessionEntry;
    return sessionEntry.data;
  }

  const originLatLng = coreLib?.LatLng ? new coreLib.LatLng(center.lat, center.lng) : null;
  const searchRadius = 5000;
  const resultsByCategory = {};

  const categoryResults = await Promise.all(
    NEIGHBORHOOD_CATEGORIES.map(async (category) => {
      let places = [];
      try {
        const res = await placesLib.Place.searchNearby({
          fields: [
            'id',
            'displayName',
            'location',
            'formattedAddress',
            'primaryTypeDisplayName',
            'googleMapsURI',
            'rating',
          ],
          locationRestriction: {
            center: { lat: center.lat, lng: center.lng },
            radius: searchRadius,
          },
          includedTypes: category.includedTypes,
          maxResultCount: 5,
          rankPreference: placesLib.SearchNearbyRankPreference?.DISTANCE,
          language: 'en',
          region: 'in',
          internalUsageAttributionIds: GOOGLE_MAPS_ATTRIBUTION_IDS,
        });
        places = res?.places || [];
      } catch (err) {
        if (notifyQuotaIfExceeded(err)) {
          throw err;
        }
      }

      if (places.length === 0 && category.textFallback) {
        try {
          const textRes = await placesLib.Place.searchByText({
            textQuery: `${category.textFallback} near ${property.locality || ''} ${property.city}`,
            fields: [
              'id',
              'displayName',
              'location',
              'formattedAddress',
              'primaryTypeDisplayName',
              'googleMapsURI',
              'rating',
            ],
            locationBias: {
              center: { lat: center.lat, lng: center.lng },
              radius: 8000,
            },
            maxResultCount: 4,
            language: 'en',
            region: 'in',
            internalUsageAttributionIds: GOOGLE_MAPS_ATTRIBUTION_IDS,
          });
          places = textRes?.places || [];
        } catch (err) {
          if (notifyQuotaIfExceeded(err)) {
            throw err;
          }
        }
      }

      const normalized = places
        .map((place) => {
          const coords = extractLatLng(place.location);
          if (!coords) return null;

          let distanceMeters = null;
          if (geometryLib?.spherical && originLatLng && coreLib?.LatLng) {
            const destLatLng = new coreLib.LatLng(coords.lat, coords.lng);
            distanceMeters = geometryLib.spherical.computeDistanceBetween(originLatLng, destLatLng);
          }

          const rawName =
            typeof place.displayName === 'string'
              ? place.displayName
              : place.displayName?.text;
          const rawTypeLabel =
            typeof place.primaryTypeDisplayName === 'string'
              ? place.primaryTypeDisplayName
              : place.primaryTypeDisplayName?.text;

          return {
            id: place.id || `${category.key}-${coords.lat}-${coords.lng}`,
            categoryKey: category.key,
            categoryLabel: category.shortLabel,
            name: rawName || 'Nearby Place',
            address: place.formattedAddress || '',
            typeLabel: rawTypeLabel || category.shortLabel,
            rating: typeof place.rating === 'number' ? place.rating : null,
            googleMapsURI: place.googleMapsURI || '',
            lat: coords.lat,
            lng: coords.lng,
            distanceMeters,
          };
        })
        .filter(Boolean)
        .sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity));

      return [category.key, normalized];
    })
  );

  categoryResults.forEach(([key, list]) => {
    resultsByCategory[key] = list;
  });

  const payload = { cachedAt: Date.now(), data: resultsByCategory };
  memoryNearbyCache[cacheKey] = payload;
  stored[cacheKey] = payload;
  writeJsonStorage(sessionStorage, NEARBY_CACHE_STORAGE_KEY, stored);

  return resultsByCategory;
}

export function formatShortINR(amount) {
  const num = Number(amount || 0);
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  if (num >= 1000) {
    return `₹${Math.round(num / 1000)}k`;
  }
  return `₹${num}`;
}
