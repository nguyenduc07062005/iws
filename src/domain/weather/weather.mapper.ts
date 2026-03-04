import type {
  WeatherBundleVM,
  CurrentWeatherVM,
  HourlyForecastVM,
  DailyForecastVM,
} from "./weather.types";

function toMaterialIcon(main: string): string {
  const m = main.toLowerCase();
  if (m.includes("thunder")) return "thunderstorm";
  if (m.includes("rain") || m.includes("drizzle")) return "rainy";
  if (m.includes("snow")) return "weather_snowy";
  if (m.includes("cloud")) return "cloud";
  if (m.includes("mist") || m.includes("fog") || m.includes("haze"))
    return "foggy";
  return "sunny";
}

function formatHour(ts: number): string {
  const d = new Date(ts * 1000);
  const h = d.getHours();
  const ap = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${hh} ${ap}`;
}

function formatDay(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString("en-US", { weekday: "short" });
}

export function buildBundleVM(current: any, forecast: any): WeatherBundleVM {
  const cityLabel = `${current.name}, ${current.sys?.country ?? ""}`.trim();

  const currentVM: CurrentWeatherVM = {
    cityLabel,
    tempC: Math.round(current.main.temp),
    feelsLikeC: Math.round(current.main.feels_like),
    humidity: current.main.humidity,
    windKmh: Math.round(current.wind.speed * 3.6),
    windDeg: current.wind.deg,
    description: current.weather?.[0]?.description ?? "—",
    iconName: toMaterialIcon(current.weather?.[0]?.main ?? ""),
    sunriseUnix: current.sys?.sunrise,
    sunsetUnix: current.sys?.sunset,
    timezoneOffsetSec: current.timezone,
  };

  // Hourly: lấy 8 slot đầu (3h/slot => 24h)
  const hourly: HourlyForecastVM[] = forecast.list
    .slice(0, 8)
    .map((x: any) => ({
      timeLabel: formatHour(x.dt),
      tempC: Math.round(x.main.temp),
      iconName: toMaterialIcon(x.weather?.[0]?.main ?? ""),
    }));

  // Daily: gom theo ngày (lấy min/max)
  const byDay = new Map<
    string,
    { min: number; max: number; icon: string; ts: number }
  >();

  for (const x of forecast.list) {
    const dayKey = new Date(x.dt * 1000).toDateString();
    const cur = byDay.get(dayKey);
    const min = x.main.temp_min;
    const max = x.main.temp_max;
    const icon = toMaterialIcon(x.weather?.[0]?.main ?? "");

    if (!cur) byDay.set(dayKey, { min, max, icon, ts: x.dt });
    else
      byDay.set(dayKey, {
        min: Math.min(cur.min, min),
        max: Math.max(cur.max, max),
        icon: cur.icon,
        ts: cur.ts,
      });
  }

  const daily: DailyForecastVM[] = Array.from(byDay.values())
    .sort((a, b) => a.ts - b.ts)
    .slice(0, 5) // OWM free forecast thường là 5-day
    .map((d) => ({
      dayLabel: formatDay(d.ts),
      minC: Math.round(d.min),
      maxC: Math.round(d.max),
      iconName: d.icon,
    }));

  return { current: currentVM, hourly, daily };
}
