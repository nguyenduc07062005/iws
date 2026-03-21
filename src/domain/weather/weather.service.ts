import { requireEnv } from "../../config/env";
import { fetchJson } from "../../utils/fetchJson";
import type { GeoItem } from "./weather.types";

const API = "https://api.openweathermap.org";
type RequestOptions = { signal?: AbortSignal };

type OwmGeo = {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
};

export type OwmCurrent = {
  name: string;
  weather: { description: string; main: string }[];
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
  };
  wind: { speed: number; deg: number };
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number;
  visibility?: number;
  clouds?: { all: number };
  dt: number;
};

export type OwmOneCall = {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  current: {
    dt: number;
    sunrise?: number;
    sunset?: number;
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
    uvi?: number;
    clouds?: number;
    visibility?: number;
    wind_speed: number;
    wind_deg: number;
    weather: { main: string; description: string }[];
  };
  hourly: Array<{
    dt: number;
    temp: number;
    pop?: number;
    weather: { main: string; description: string }[];
  }>;
  daily: Array<{
    dt: number;
    sunrise?: number;
    sunset?: number;
    temp: {
      min: number;
      max: number;
      day?: number;
      night?: number;
      eve?: number;
      morn?: number;
    };
    pressure: number;
    humidity: number;
    wind_speed: number;
    wind_deg: number;
    clouds?: number;
    uvi?: number;
    pop?: number;
    summary?: string;
    weather: { main: string; description: string }[];
  }>;
};

export async function searchCities(
  q: string,
  options?: RequestOptions,
): Promise<GeoItem[]> {
  const key = requireEnv("OWM_API_KEY");
  const url = `${API}/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=6&appid=${key}`;
  const data = await fetchJson<OwmGeo[]>(url, {
    signal: options?.signal,
    timeoutMs: 8_000,
    retries: 1,
  });

  return data.map((item) => ({
    name: item.name,
    country: item.country,
    state: item.state,
    lat: item.lat,
    lon: item.lon,
  }));
}

export async function getCurrentByCoord(
  lat: number,
  lon: number,
  options?: RequestOptions,
): Promise<OwmCurrent> {
  const key = requireEnv("OWM_API_KEY");
  const url = `${API}/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`;
  return fetchJson<OwmCurrent>(url, {
    signal: options?.signal,
    timeoutMs: 12_000,
    retries: 1,
  });
}

export async function getOneCallByCoord(
  lat: number,
  lon: number,
  options?: RequestOptions,
): Promise<OwmOneCall> {
  const key = requireEnv("OWM_API_KEY");
  const url =
    `${API}/data/3.0/onecall?lat=${lat}&lon=${lon}` +
    `&exclude=minutely,alerts&units=metric&appid=${key}`;

  return fetchJson<OwmOneCall>(url, {
    signal: options?.signal,
    timeoutMs: 12_000,
    retries: 1,
  });
}
