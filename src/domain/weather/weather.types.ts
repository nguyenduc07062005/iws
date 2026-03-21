export type Unit = "c" | "f";

export type GeoItem = {
  name: string;
  country?: string;
  state?: string;
  lat: number;
  lon: number;
};

export type CurrentWeatherVM = {
  cityLabel: string;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  windDeg: number;
  description: string;
  iconName: string;
  pressureHpa?: number;
  visibilityKm?: number;
  cloudCoverPct?: number;
  sunriseUnix?: number;
  sunsetUnix?: number;
  timezoneOffsetSec?: number;
  updatedAtUnix?: number;
  uvIndex?: number;
  aqiUsEpa?: number;
  pm25?: number;
  pm10?: number;
};

export type HourlyForecastVM = {
  timeLabel: string;
  tempC: number;
  iconName: string;
  precipChancePct?: number;
};

export type DailyForecastVM = {
  dayLabel: string;
  minC: number;
  maxC: number;
  iconName: string;
  precipChancePct?: number;
};

export type WeatherBundleVM = {
  current: CurrentWeatherVM;
  hourly: HourlyForecastVM[];
  daily: DailyForecastVM[];
};
