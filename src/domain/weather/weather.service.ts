import { requireEnv } from "../../config/env";
import { fetchJson } from "../../utils/fetchJson";
import type { GeoItem } from "./weather.types";

const API = "https://api.openweathermap.org";

type OwmGeo = {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
};
type OwmCurrent = {
  name: string;
  weather: { description: string; main: string }[];
  main: { temp: number; feels_like: number; humidity: number };
  wind: { speed: number; deg: number };
  sys: { country: string };
};

type OwmForecast = {
  list: Array<{
    dt: number;
    main: {
      temp: number;
      temp_min: number;
      temp_max: number;
      humidity: number;
    };
    weather: { main: string; description: string }[];
    wind: { speed: number; deg: number };
  }>;
  city: { name: string; country: string };
};

export async function searchCities(q: string): Promise<GeoItem[]> {
  const key = requireEnv("OWM_API_KEY");
  const url = `${API}/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=6&appid=${key}`;
  const data = await fetchJson<OwmGeo[]>(url);

  return data.map((x) => ({
    name: x.name,
    country: x.country,
    state: x.state,
    lat: x.lat,
    lon: x.lon,
  }));
}

export async function getCurrentByCoord(
  lat: number,
  lon: number,
): Promise<OwmCurrent> {
  const key = requireEnv("OWM_API_KEY");
  const url = `${API}/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`;
  return fetchJson<OwmCurrent>(url);
}

export async function getForecastByCoord(
  lat: number,
  lon: number,
): Promise<OwmForecast> {
  const key = requireEnv("OWM_API_KEY");
  const url = `${API}/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${key}&units=metric`;
  return fetchJson<OwmForecast>(url);
}
