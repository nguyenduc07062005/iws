export type Unit = "c" | "f";

export type GeoItem = {
  name: string;
  country?: string;
  state?: string;
  lat: number;
  lon: number;
};

export type CurrentWeatherVM = {
  cityLabel: string; // "Ho Chi Minh City, VN"
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  windDeg: number;
  description: string;
  iconName: string; // material icon name: "sunny", "rainy"...
  sunriseUnix?: number; // seconds
  sunsetUnix?: number; // seconds
  timezoneOffsetSec?: number; // seconds
  uvIndex?: number;
  aqiUsEpa?: number; // 1..6
  pm25?: number;
  pm10?: number;
};

export type HourlyForecastVM = {
  timeLabel: string; // "1 PM"
  tempC: number;
  iconName: string;
};

export type DailyForecastVM = {
  dayLabel: string; // "Tue"
  minC: number;
  maxC: number;
  iconName: string;
};

export type WeatherBundleVM = {
  current: CurrentWeatherVM;
  hourly: HourlyForecastVM[]; // 24h+
  daily: DailyForecastVM[]; // 3+ days (OWM free thường ra 5-day)
};
