import type {
  CurrentWeatherVM,
  DailyForecastVM,
  HourlyForecastVM,
  WeatherBundleVM,
} from "./weather.types";
import type { OwmCurrent, OwmOneCall } from "./weather.service";

function toMaterialIcon(main: string): string {
  const normalized = main.toLowerCase();
  if (normalized.includes("thunder")) return "thunderstorm";
  if (normalized.includes("rain") || normalized.includes("drizzle")) {
    return "rainy";
  }
  if (normalized.includes("snow")) return "weather_snowy";
  if (normalized.includes("cloud")) return "cloud";
  if (
    normalized.includes("mist") ||
    normalized.includes("fog") ||
    normalized.includes("haze")
  ) {
    return "foggy";
  }
  return "sunny";
}

function toWeatherDate(unix: number, timezoneOffsetSec: number) {
  return new Date((unix + timezoneOffsetSec) * 1000);
}

function formatHour(unix: number, timezoneOffsetSec: number): string {
  const date = toWeatherDate(unix, timezoneOffsetSec);
  const hour = date.getUTCHours();
  const suffix = hour >= 12 ? "PM" : "AM";
  const normalizedHour = ((hour + 11) % 12) + 1;
  return `${normalizedHour} ${suffix}`;
}

function formatDay(unix: number, timezoneOffsetSec: number): string {
  return toWeatherDate(unix, timezoneOffsetSec).toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function toChancePercent(chance?: number) {
  if (typeof chance !== "number") return undefined;
  return Math.round(chance * 100);
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

export function buildBundleVM(
  location: OwmCurrent,
  oneCall: OwmOneCall,
): WeatherBundleVM {
  const cityLabel = `${location.name}, ${location.sys.country}`.trim();
  const timezoneOffsetSec =
    oneCall.timezone_offset ?? location.timezone ?? 0;

  const currentVM: CurrentWeatherVM = {
    cityLabel,
    tempC: Math.round(oneCall.current.temp),
    feelsLikeC: Math.round(oneCall.current.feels_like),
    humidity: oneCall.current.humidity,
    windKmh: Math.round(oneCall.current.wind_speed * 3.6),
    windDeg: oneCall.current.wind_deg,
    description: oneCall.current.weather[0]?.description ?? "-",
    iconName: toMaterialIcon(oneCall.current.weather[0]?.main ?? ""),
    pressureHpa: oneCall.current.pressure,
    visibilityKm:
      typeof oneCall.current.visibility === "number"
        ? round1(oneCall.current.visibility / 1000)
        : undefined,
    cloudCoverPct: oneCall.current.clouds,
    sunriseUnix: oneCall.current.sunrise,
    sunsetUnix: oneCall.current.sunset,
    timezoneOffsetSec,
    updatedAtUnix: oneCall.current.dt,
    uvIndex: oneCall.current.uvi,
  };

  const hourly: HourlyForecastVM[] = oneCall.hourly.slice(0, 8).map((item) => ({
    timeLabel: formatHour(item.dt, timezoneOffsetSec),
    tempC: Math.round(item.temp),
    iconName: toMaterialIcon(item.weather[0]?.main ?? ""),
    precipChancePct: toChancePercent(item.pop),
  }));

  const daily: DailyForecastVM[] = oneCall.daily.slice(0, 8).map((item) => ({
    dayLabel: formatDay(item.dt, timezoneOffsetSec),
    minC: Math.round(item.temp.min),
    maxC: Math.round(item.temp.max),
    iconName: toMaterialIcon(item.weather[0]?.main ?? ""),
    precipChancePct: toChancePercent(item.pop),
  }));

  return { current: currentVM, hourly, daily };
}
