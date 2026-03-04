import { useEffect, useMemo, useState } from "react";
import {
  searchCities,
  type CitySearchItem,
} from "../domain/weather/city.service";
import { useDebouncedValue } from "./useDebouncedValue";

type SearchStatus = "idle" | "loading" | "success" | "error";

export function useCitySearch() {
  const [query, setQuery] = useState("");
  const debounced = useDebouncedValue(query, 300);

  const [status, setStatus] = useState<SearchStatus>("idle");
  const [items, setItems] = useState<CitySearchItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const canSearch = useMemo(() => debounced.trim().length >= 2, [debounced]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (!canSearch) {
        setItems([]);
        setStatus("idle");
        setError(null);
        return;
      }

      setStatus("loading");
      setError(null);

      try {
        const res = await searchCities(debounced);
        if (cancelled) return;
        setItems(res);
        setStatus("success");
      } catch (e) {
        if (cancelled) return;
        setError("Search failed");
        setStatus("error");
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [debounced, canSearch]);

  const clear = () => {
    setQuery("");
    setItems([]);
    setStatus("idle");
    setError(null);
  };

  return { query, setQuery, status, items, error, clear };
}
