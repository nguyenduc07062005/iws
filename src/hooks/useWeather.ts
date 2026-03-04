import { useCallback, useState } from "react";
import type { WeatherBundleVM } from "../domain/weather/weather.types";

import { fetchUvIndex } from "../domain/weather/uv.service";
import { fetchAqi } from "../domain/weather/aqi.service";

import {
  getCurrentByCoord,
  getForecastByCoord,
} from "../domain/weather/weather.service";
import { buildBundleVM } from "../domain/weather/weather.mapper";

type Status = "idle" | "loading" | "success" | "error";

export function useWeather() {
  const [status, setStatus] = useState<Status>("idle");
  const [data, setData] = useState<WeatherBundleVM | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadByCoord = useCallback(async (lat: number, lon: number) => {
    setStatus("loading");
    setError(null);

    try {
      // Fetch: OpenWeather (core) + WeatherAPI (UV + AQI) song song
      const [cur, fc, uv, aqi] = await Promise.all([
        getCurrentByCoord(lat, lon),
        getForecastByCoord(lat, lon),
        fetchUvIndex(lat, lon).catch(() => null),
        fetchAqi(lat, lon).catch(() => ({
          aqiUsEpa: undefined,
          pm25: undefined,
          pm10: undefined,
        })),
      ]);

      const bundle = buildBundleVM(cur, fc);

      // Inject UV
      if (uv !== null) {
        bundle.current.uvIndex = uv;
      }

      // Inject AQI
      bundle.current.aqiUsEpa = aqi.aqiUsEpa;
      bundle.current.pm25 = aqi.pm25;
      bundle.current.pm10 = aqi.pm10;

      setData(bundle);
      setStatus("success");
    } catch (e: any) {
      const msg =
        e?.type === "http" && e?.status === 404
          ? "City not found"
          : e?.type === "timeout"
            ? "Request timed out"
            : "Failed to load weather data";

      setError(msg);
      setStatus("error");
    }
  }, []);

  return { status, data, error, loadByCoord };
}
