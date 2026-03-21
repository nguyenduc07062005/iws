import { useEffect, useMemo, useState } from "react";
import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import Icon from "../ui/Icon";

/**
 * Component hiển thị thông tin Mặt trời mọc/lặn và tiến độ ban ngày.
 * Giao diện Glassmorphism với thanh tiến độ trực quan.
 */
export default function SunMoonCard({
  current,
}: {
  /** Dữ liệu thời tiết hiện tại chứa thông tin bình minh/hoàng hôn */
  current: CurrentWeatherVM;
}) {
  const sunrise = formatLocalTime(
    current.sunriseUnix,
    current.timezoneOffsetSec,
  );
  const sunset = formatLocalTime(current.sunsetUnix, current.timezoneOffsetSec);
  const daylight = calcDaylight(current.sunriseUnix, current.sunsetUnix);
  const nowUnix = useNowUnix(60);

  const { progress, isDayValid, isDaytime } = useMemo(() => {
    const sunriseUnix = current.sunriseUnix ?? 0;
    const sunsetUnix = current.sunsetUnix ?? 0;

    if (!sunriseUnix || !sunsetUnix || sunsetUnix <= sunriseUnix) {
      return { progress: 0, isDayValid: false, isDaytime: false };
    }

    const nextProgress = clamp(
      (nowUnix - sunriseUnix) / (sunsetUnix - sunriseUnix),
      0,
      1,
    );
    const nextIsDaytime = nowUnix >= sunriseUnix && nowUnix <= sunsetUnix;

    return {
      progress: nextProgress,
      isDayValid: true,
      isDaytime: nextIsDaytime,
    };
  }, [current.sunriseUnix, current.sunsetUnix, nowUnix]);

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-white/70 via-white/60 to-amber-50/30 p-5 dark:from-slate-800/60 dark:via-slate-800/50 dark:to-slate-700/40 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="mt-2 text-xl font-black tracking-tight text-slate-900 dark:text-white">
            Sun &amp; Moon
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-white/78">
            {isDayValid
              ? isDaytime
                ? "Daytime in progress"
                : "Night time"
              : "Sun data unavailable"}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-700/30 dark:text-amber-50">
          <Icon
            name="wb_twilight"
            className="text-[16px] text-amber-500 dark:text-amber-200"
          />
          {daylight}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TimePill icon="wb_sunny" label="Sunrise" value={sunrise} />
        <TimePill icon="nights_stay" label="Sunset" value={sunset} />
      </div>

      <div className="mt-5 rounded-[1.7rem] bg-gradient-to-r from-amber-50/50 via-white/40 to-indigo-50/50 p-4 dark:from-slate-700/60 dark:via-slate-700/50 dark:to-slate-800/60 border border-white/40 dark:border-white/5 backdrop-blur-md shadow-inner">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-white/72">
          <span>{sunrise}</span>
          <span>{sunset}</span>
        </div>

        <div className="relative mt-3 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900/70">
          <div
            className={[
              "absolute inset-y-0 left-0 bg-gradient-to-r",
              isDaytime
                ? "from-amber-300 to-orange-500"
                : "from-slate-300 to-slate-400",
            ].join(" ")}
            style={{ width: `${isDayValid ? progress * 100 : 0}%` }}
          />

          {isDayValid && (
            <div
              className={[
                "absolute top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full border-4 border-white shadow-[0_8px_22px_rgba(0,0,0,0.08)] dark:border-slate-900",
                isDaytime ? "bg-orange-500" : "bg-slate-400",
              ].join(" ")}
              style={{ left: `calc(${progress * 100}% - 14px)` }}
              aria-label="Day progress"
            >
              <Icon name="wb_sunny" className="text-[14px] text-white" />
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-white/80">
          <span className="inline-flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isDaytime ? "bg-orange-400" : "bg-slate-400"
              }`}
            />
            {isDaytime ? "Sun is up" : "Sun is down"}
          </span>
        </div>
      </div>
    </section>
  );
}

function TimePill({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-white/80 to-slate-50/60 p-4 dark:from-slate-700/80 dark:to-slate-800/60 border border-white/60 dark:border-white/5 backdrop-blur-md shadow-sm">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-white/80">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-50 shadow-soft dark:bg-amber-700/30">
          <Icon
            name={icon}
            className="text-[16px] text-amber-600 dark:text-amber-200"
          />
        </span>
        {label}
      </div>
      <div className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
        {value}
      </div>
    </div>
  );
}

function useNowUnix(tickSeconds: number) {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const id = window.setInterval(
      () => setNow(Math.floor(Date.now() / 1000)),
      tickSeconds * 1000,
    );
    return () => window.clearInterval(id);
  }, [tickSeconds]);

  return now;
}

function formatLocalTime(unix?: number, timezoneOffsetSec?: number) {
  if (!unix || timezoneOffsetSec === undefined) return "-";

  const date = new Date((unix + timezoneOffsetSec) * 1000);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function calcDaylight(sunrise?: number, sunset?: number) {
  if (!sunrise || !sunset || sunset <= sunrise) return "-";

  const minutes = Math.max(0, Math.round((sunset - sunrise) / 60));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${String(remainingMinutes).padStart(2, "0")}m`;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
