import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import { pickHeroTheme } from "./heroTheme";
import Icon from "../ui/Icon";

type Unit = "c" | "f";

export default function CurrentWeatherHero({
  current,
  unit,
}: {
  current: CurrentWeatherVM;
  unit: Unit;
}) {
  const theme = pickHeroTheme(current);
  
  const temp = formatTemp(current.tempC, unit);
  const feels = formatTemp(current.feelsLikeC, unit);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-soft group min-h-[400px]">
      {/* Dynamic Background Layer */}
      <div className="absolute inset-0 z-0">
        {/* Base theme gradient */}
        <div className={`absolute inset-0 z-10 bg-gradient-to-br ${theme.gradientClass} backdrop-blur-[1px] mix-blend-multiply`} style={{ opacity: theme.overlayOpacity + 0.2 }} />
        
        {theme.bgKind === "video" ? (
          <video
            key={theme.bgSrc}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover transition-opacity duration-1000 ease-in-out motion-reduce:duration-0"
          >
            <source src={theme.bgSrc} type="video/mp4" />
          </video>
        ) : (
          <img
            src={theme.bgSrc}
            alt="weather-background"
            className="w-full h-full object-cover transition-opacity duration-1000 ease-in-out motion-reduce:duration-0"
          />
        )}
        
        {/* New Dark Overlay for Readability */}
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-slate-950/55 via-slate-900/35 to-slate-900/15" />
      </div>

      {/* Main Content */}
      <div className="relative z-30 p-6 md:p-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 md:gap-12">
        <div className="flex flex-col gap-4 md:gap-2 w-full lg:w-auto">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-md border border-white/20 shadow-sm drop-shadow-sm">
              Current Weather • {theme.label}
            </span>
          </div>

          <div className="flex flex-row items-center gap-6 md:gap-8">
            <h2 className="text-7xl sm:text-8xl md:text-9xl font-thin text-white tracking-tighter leading-none drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
              {temp}°
            </h2>

            {/* Dynamic Asset Icon */}
            <div className="p-3 md:p-4 bg-white/10 rounded-3xl backdrop-blur-sm border border-white/20 shadow-lg shrink-0">
              <img 
                src={theme.iconSrc} 
                alt={theme.label} 
                className="w-16 h-16 md:w-20 md:h-20 object-contain drop-shadow-md"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1 mt-2 text-white">
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
              {capitalize(current.description)}
            </h3>
            <p className="text-white/90 text-base md:text-lg font-medium drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]">
              Feels like {feels}°
            </p>
          </div>
        </div>

        {/* Right side stats */}
        <div className="w-full lg:w-auto min-w-[240px] grid grid-cols-1 sm:grid-cols-3 lg:flex lg:flex-col gap-3">
          {/* wind */}
          <div className="glass-card flex items-center gap-3 p-3 md:p-4 rounded-2xl transition-transform hover:scale-105 bg-white/15 backdrop-blur-md border border-white/20 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-blue-600 shrink-0">
              <Icon name="air" />
            </div>
            <div className="min-w-0">
              <p className="text-white/80 text-xs uppercase tracking-wider font-bold truncate">
                Wind
              </p>
              <p className="text-white font-bold text-lg whitespace-nowrap">
                {Math.round(current.windKmh)} <span className="text-sm">km/h</span>{" "}
                <span className="text-sm font-normal text-white/70">
                  {windDir(current.windDeg)}
                </span>
              </p>
            </div>
          </div>

          {/* humidity */}
          <div className="glass-card flex items-center gap-3 p-3 md:p-4 rounded-2xl transition-transform hover:scale-105 bg-white/15 backdrop-blur-md border border-white/20 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-blue-500 shrink-0">
              <Icon name="water_drop" />
            </div>
            <div className="min-w-0">
              <p className="text-white/80 text-xs uppercase tracking-wider font-bold truncate">
                Humidity
              </p>
              <p className="text-white font-bold text-lg">
                {Math.round(current.humidity)}%
              </p>
            </div>
          </div>

          {/* UV quick chip */}
          {typeof current.uvIndex === "number" && (
            <div className="glass-card flex items-center gap-3 p-3 md:p-4 rounded-2xl transition-transform hover:scale-105 bg-white/15 backdrop-blur-md border border-white/20 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-orange-500 shrink-0">
                <Icon name="wb_sunny" />
              </div>
              <div className="min-w-0">
                <p className="text-white/80 text-xs uppercase tracking-wider font-bold truncate">
                  UV Index
                </p>
                <p className="text-white font-bold text-lg">
                  {round1(current.uvIndex)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function formatTemp(tempC: number, unit: Unit) {
  if (unit === "f") return Math.round(tempC * (9 / 5) + 32);
  return Math.round(tempC);
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

function capitalize(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function windDir(deg?: number) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const d = deg ?? 0;
  const i = Math.round(d / 45) % 8;
  return dirs[i];
}
