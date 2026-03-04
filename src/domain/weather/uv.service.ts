import { fetchJson } from "../../utils/fetchJson";

type WeatherApiForecastResp = {
  forecast?: {
    forecastday?: Array<{
      day?: {
        uv?: number;
      };
    }>;
  };
};

export async function fetchUvIndex(
  lat: number,
  lon: number,
): Promise<number | null> {
  const key = import.meta.env.VITE_WEATHERAPI_KEY as string | undefined;
  if (!key) throw new Error("Missing VITE_WEATHERAPI_KEY in .env");

  // WeatherAPI: forecast có field day.uv
  const url =
    `https://api.weatherapi.com/v1/forecast.json` +
    `?key=${encodeURIComponent(key)}` +
    `&q=${lat},${lon}` +
    `&days=1` +
    `&aqi=no&alerts=no`;

  const data = await fetchJson<WeatherApiForecastResp>(url);
  const uv = data.forecast?.forecastday?.[0]?.day?.uv;

  return typeof uv === "number" ? uv : null;
}
