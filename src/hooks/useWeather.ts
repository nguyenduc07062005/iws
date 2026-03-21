import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WeatherBundleVM } from "../domain/weather/weather.types";
import { fetchAqi } from "../domain/weather/aqi.service";
import { buildBundleVM } from "../domain/weather/weather.mapper";
import {
  getCurrentByCoord,
  getOneCallByCoord,
} from "../domain/weather/weather.service";
import { isFetchJsonError } from "../utils/fetchJson";
import { readStorage, writeStorage } from "../utils/storage";

type Status = "idle" | "loading" | "success" | "error";
type WeatherSource = "live" | "cache" | null;
type LoadOptions = { force?: boolean };
type CachedWeatherEntry = {
  data: WeatherBundleVM;
  timestamp: number;
};
type CachedWeatherStore = Record<string, CachedWeatherEntry>;
type AqiData = Awaited<ReturnType<typeof fetchAqi>>;

const WEATHER_CACHE_KEY = "weather-cache-v2";
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHED_LOCATIONS = 8;

let memoryWeatherCache: CachedWeatherStore | null = null;

function loadWeatherCache() {
  if (memoryWeatherCache) {
    return memoryWeatherCache;
  }

  memoryWeatherCache = readStorage<CachedWeatherStore>(WEATHER_CACHE_KEY, {});
  return memoryWeatherCache;
}

function saveWeatherCache(cache: CachedWeatherStore) {
  memoryWeatherCache = cache;
  writeStorage(WEATHER_CACHE_KEY, cache);
}

function getCacheKey(lat: number, lon: number) {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

function getCachedWeather(lat: number, lon: number) {
  const cache = loadWeatherCache();
  return cache[getCacheKey(lat, lon)] ?? null;
}

function setCachedWeather(
  lat: number,
  lon: number,
  entry: CachedWeatherEntry,
) {
  const cache = loadWeatherCache();
  const next: CachedWeatherStore = {
    ...cache,
    [getCacheKey(lat, lon)]: entry,
  };

  const entries = Object.entries(next).sort(
    (left, right) => right[1].timestamp - left[1].timestamp,
  );
  const trimmed = Object.fromEntries(entries.slice(0, MAX_CACHED_LOCATIONS));
  saveWeatherCache(trimmed);
}

function isFreshCache(entry: CachedWeatherEntry) {
  return Date.now() - entry.timestamp <= WEATHER_CACHE_TTL_MS;
}

function getWeatherErrorMessage(error: unknown) {
  if (isFetchJsonError(error) && error.type === "http" && error.status === 404) {
    return "City not found";
  }

  if (isFetchJsonError(error) && error.type === "http" && error.status === 429) {
    return "Too many weather requests. Please wait a moment.";
  }

  if (isFetchJsonError(error) && error.type === "timeout") {
    return "Request timed out";
  }

  if (isFetchJsonError(error) && error.type === "network") {
    return "Network error. Check your connection.";
  }

  return "Failed to load weather data";
}

export function useWeather() {
  const [status, setStatus] = useState<Status>("idle");
  const [data, setData] = useState<WeatherBundleVM | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<WeatherSource>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const activeRequestRef = useRef<AbortController | null>(null);
  const latestCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const requestIdRef = useRef(0);

  const loadByCoord = useCallback(
    async (lat: number, lon: number, options?: LoadOptions) => {
      latestCoordsRef.current = { lat, lon };
      const cached = getCachedWeather(lat, lon);

      if (!options?.force && cached && isFreshCache(cached)) {
        setData(cached.data);
        setError(null);
        setSource("cache");
        setLastUpdated(cached.timestamp);
        setStatus("success");
        return;
      }

      activeRequestRef.current?.abort();
      const controller = new AbortController();
      activeRequestRef.current = controller;
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      if (cached) {
        setData(cached.data);
        setSource("cache");
        setLastUpdated(cached.timestamp);
      }

      setStatus("loading");
      setError(null);

      try {
        const [current, oneCall, aqi] = await Promise.all([
          getCurrentByCoord(lat, lon, { signal: controller.signal }),
          getOneCallByCoord(lat, lon, { signal: controller.signal }),
          fetchAqi(lat, lon, { signal: controller.signal }).catch<AqiData>(() => ({
            aqiUsEpa: undefined,
            pm25: undefined,
            pm10: undefined,
          })),
        ]);

        if (requestId !== requestIdRef.current) return;

        const bundle = buildBundleVM(current, oneCall);

        bundle.current.aqiUsEpa = aqi.aqiUsEpa;
        bundle.current.pm25 = aqi.pm25;
        bundle.current.pm10 = aqi.pm10;

        const timestamp = Date.now();
        setCachedWeather(lat, lon, { data: bundle, timestamp });

        setData(bundle);
        setStatus("success");
        setError(null);
        setSource("live");
        setLastUpdated(timestamp);
      } catch (error: unknown) {
        if (isFetchJsonError(error) && error.type === "aborted") {
          return;
        }

        if (requestId !== requestIdRef.current) return;

        const message = getWeatherErrorMessage(error);

        if (cached) {
          setData(cached.data);
          setStatus("success");
          setSource("cache");
          setLastUpdated(cached.timestamp);
          setError(
            `Showing saved weather because live data could not be loaded. ${message}`,
          );
          return;
        }

        setError(message);
        setStatus("error");
      } finally {
        if (activeRequestRef.current === controller) {
          activeRequestRef.current = null;
        }
      }
    },
    [],
  );

  useEffect(
    () => () => {
      activeRequestRef.current?.abort();
    },
    [],
  );

  const retryLast = useCallback(async () => {
    const coords = latestCoordsRef.current;
    if (!coords) return;
    await loadByCoord(coords.lat, coords.lon, { force: true });
  }, [loadByCoord]);

  const isRefreshing = useMemo(
    () => status === "loading" && data !== null,
    [status, data],
  );

  return {
    status,
    data,
    error,
    source,
    lastUpdated,
    isRefreshing,
    loadByCoord,
    retryLast,
  };
}
