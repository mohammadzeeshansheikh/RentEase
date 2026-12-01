import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { propertyService } from '../services/propertyService.js';
import {
  INDIAN_CITIES,
  MAJOR_INDIAN_CITIES,
  NAGPUR_REGION_LOCATIONS,
  formatCityName,
  isValidCityName,
} from '../utils/formatters.js';

const STORAGE_KEY = 'rentease_custom_cities';
const BASE_CITY_MAP = new Map(INDIAN_CITIES.map((city) => [city.toLowerCase(), city]));

function readStoredCustomCities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => formatCityName(item))
      .filter((item) => isValidCityName(item) && !BASE_CITY_MAP.has(item.toLowerCase()));
  } catch {
    return [];
  }
}

function deduplicateCities(list) {
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const formatted = formatCityName(item);
    if (!isValidCityName(formatted)) continue;
    const key = formatted.toLowerCase();
    if (BASE_CITY_MAP.has(key) || seen.has(key)) continue;
    seen.add(key);
    result.push(formatted);
  }
  return result;
}

const CityContext = createContext(null);

export function CityProvider({ children }) {
  const [customCities, setCustomCities] = useState(() => readStoredCustomCities());

  useEffect(() => {
    let active = true;
    propertyService
      .getAllProperties()
      .then((properties) => {
        if (!active || !Array.isArray(properties)) return;
        const fromDb = properties.map((p) => p?.city).filter(Boolean);
        if (fromDb.length === 0) return;
        setCustomCities((prev) => {
          const merged = deduplicateCities([...prev, ...fromDb]);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore storage quota errors
          }
          return merged;
        });
      })
      .catch(() => {
        // Non-blocking initial sync
      });
    return () => {
      active = false;
    };
  }, []);

  const cities = useMemo(
    () => [...MAJOR_INDIAN_CITIES, ...NAGPUR_REGION_LOCATIONS, ...customCities],
    [customCities]
  );

  const resolveCityName = useCallback(
    (rawName) => {
      const formatted = formatCityName(rawName);
      if (!formatted) return '';
      const lower = formatted.toLowerCase();
      const existing = cities.find((city) => city.toLowerCase() === lower);
      return existing || formatted;
    },
    [cities]
  );

  const addCity = useCallback(
    (rawName) => {
      const formatted = formatCityName(rawName);
      if (!isValidCityName(formatted)) return '';
      const lower = formatted.toLowerCase();
      const existingBase = BASE_CITY_MAP.get(lower);
      if (existingBase) return existingBase;

      const existingCustom = customCities.find((city) => city.toLowerCase() === lower);
      if (existingCustom) return existingCustom;

      setCustomCities((prev) => {
        if (prev.some((city) => city.toLowerCase() === lower)) {
          return prev;
        }
        const next = [...prev, formatted];
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
      return formatted;
    },
    [customCities]
  );

  const value = useMemo(
    () => ({
      cities,
      majorCities: MAJOR_INDIAN_CITIES,
      nagpurLocations: NAGPUR_REGION_LOCATIONS,
      customCities,
      addCity,
      resolveCityName,
    }),
    [cities, customCities, addCity, resolveCityName]
  );

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export function useCities() {
  const ctx = useContext(CityContext);
  if (!ctx) {
    throw new Error('useCities must be used within a CityProvider.');
  }
  return ctx;
}
