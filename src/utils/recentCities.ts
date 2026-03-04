import type { CitySearchItem } from "../domain/weather/city.service";
import { readStorage, writeStorage } from "./storage";

const KEY = "recentCities";

export function readRecentCities(limit = 5): CitySearchItem[] {
  const list = readStorage<CitySearchItem[]>(KEY, []);
  return Array.isArray(list) ? list.slice(0, limit) : [];
}

export function pushRecentCity(city: CitySearchItem, limit = 5) {
  const list = readRecentCities(50);

  // unique by id (fallback by lat/lon if id missing)
  const filtered = list.filter(
    (x) =>
      x.id !== city.id &&
      !(Math.abs(x.lat - city.lat) < 1e-8 && Math.abs(x.lon - city.lon) < 1e-8),
  );

  const next = [city, ...filtered].slice(0, limit);
  writeStorage(KEY, next);
  return next;
}

export function clearRecentCities() {
  writeStorage(KEY, []);
}
