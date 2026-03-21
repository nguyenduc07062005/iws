import { fetchJson } from "../../utils/fetchJson";
type RequestOptions = { signal?: AbortSignal };

type WeatherApiAqiResp = {
  current?: {
    air_quality?: {
      "us-epa-index"?: number;
      pm2_5?: number;
      pm10?: number;
    };
  };
};

export async function fetchAqi(
  lat: number,
  lon: number,
  options?: RequestOptions,
) {
  const key = import.meta.env.VITE_WEATHERAPI_KEY as string | undefined;
  if (!key) throw new Error("Missing VITE_WEATHERAPI_KEY in .env");

  const url =
    `https://api.weatherapi.com/v1/current.json` +
    `?key=${encodeURIComponent(key)}` +
    `&q=${lat},${lon}` +
    `&aqi=yes`;

  const data = await fetchJson<WeatherApiAqiResp>(url, {
    signal: options?.signal,
    timeoutMs: 10_000,
    retries: 1,
  });
  const aq = data.current?.air_quality;

  return {
    aqiUsEpa:
      typeof aq?.["us-epa-index"] === "number" ? aq["us-epa-index"] : undefined,
    pm25: typeof aq?.pm2_5 === "number" ? aq.pm2_5 : undefined,
    pm10: typeof aq?.pm10 === "number" ? aq.pm10 : undefined,
  };
}
