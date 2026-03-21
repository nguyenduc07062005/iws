import { useEffect, useMemo, useState } from "react";
import {
  searchCities,
  type CitySearchItem,
} from "../domain/weather/city.service";
import { isFetchJsonError } from "../utils/fetchJson";
import { useDebouncedValue } from "./useDebouncedValue";

type SearchStatus = "idle" | "loading" | "success" | "error";
type SearchCacheEntry = { items: CitySearchItem[]; timestamp: number };

const SEARCH_CACHE_TTL_MS = 30 * 60 * 1000;
const SEARCH_CACHE = new Map<string, SearchCacheEntry>();

function getCitySearchError(error: unknown) {
  if (isFetchJsonError(error) && error.type === "aborted") {
    return null;
  }

  if (isFetchJsonError(error) && error.type === "timeout") {
    return "Search timed out";
  }

  if (isFetchJsonError(error) && error.type === "http" && error.status === 429) {
    return "Too many search requests. Please wait a moment.";
  }

  return "Search failed";
}

function getCachedSearch(query: string) {
  const cached = SEARCH_CACHE.get(query);
  if (!cached) return null;

  if (Date.now() - cached.timestamp > SEARCH_CACHE_TTL_MS) {
    SEARCH_CACHE.delete(query);
    return null;
  }

  return cached.items;
}

export function useCitySearch() {
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 300);

  const [status, setStatus] = useState<SearchStatus>("idle");
  const [items, setItems] = useState<CitySearchItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const normalizedQuery = useMemo(() => debounced.trim(), [debounced]);
  const canSearch = normalizedQuery.length >= 2;

  useEffect(() => {
    const controller = new AbortController();

    const run = async () => {
      if (!canSearch) {
        setItems([]);
        setStatus("idle");
        setError(null);
        return;
      }

      const cached = getCachedSearch(normalizedQuery.toLowerCase());
      if (cached) {
        setItems(cached);
        setStatus("success");
        setError(null);
        return;
      }

      setStatus("loading");
      setError(null);

      try {
        const result = await searchCities(normalizedQuery, {
          signal: controller.signal,
        });
        SEARCH_CACHE.set(normalizedQuery.toLowerCase(), {
          items: result,
          timestamp: Date.now(),
        });
        setItems(result);
        setStatus("success");
      } catch (error: unknown) {
        const message = getCitySearchError(error);
        if (!message) return;

        setItems([]);
        setError(message);
        setStatus("error");
      }
    };

    void run();
    return () => controller.abort();
  }, [normalizedQuery, canSearch]);

  const clear = () => {
    setQuery("");
    setItems([]);
    setStatus("idle");
    setError(null);
  };

  return { query, setQuery, status, items, error, clear };
}
