import { fetchJson } from "../../utils/fetchJson";
type RequestOptions = { signal?: AbortSignal };

export type CitySearchItem = {
  id: number;
  name: string;
  region?: string;
  country?: string;
  lat: number;
  lon: number;
};

type WeatherApiCitySearchItem = {
  id: number | string;
  name: string;
  region?: string;
  country?: string;
  lat: number | string;
  lon: number | string;
};

export async function searchCities(
  q: string,
  options?: RequestOptions,
): Promise<CitySearchItem[]> {
  const key = import.meta.env.VITE_WEATHERAPI_KEY as string | undefined;
  if (!key) throw new Error("Missing VITE_WEATHERAPI_KEY in .env");

  const query = q.trim();
  if (!query) return [];

  const url =
    `https://api.weatherapi.com/v1/search.json` +
    `?key=${encodeURIComponent(key)}` +
    `&q=${encodeURIComponent(query)}`;

  const data = await fetchJson<WeatherApiCitySearchItem[]>(url, {
    signal: options?.signal,
    timeoutMs: 8_000,
    retries: 1,
  });

  return (data ?? []).map((x) => ({
    id: Number(x.id),
    name: String(x.name),
    region: x.region ? String(x.region) : undefined,
    country: x.country ? String(x.country) : undefined,
    lat: Number(x.lat),
    lon: Number(x.lon),
  }));
}
