import { useEffect, useMemo, useState } from "react";
import Icon from "../ui/Icon";
import type { CurrentWeatherVM } from "../../domain/weather/weather.types";

export default function SunMoonCard({
  current,
}: {
  current: CurrentWeatherVM;
}) {
  const sunrise = formatLocalTime(
    current.sunriseUnix,
    current.timezoneOffsetSec,
  );
  const sunset = formatLocalTime(current.sunsetUnix, current.timezoneOffsetSec);
  const daylight = calcDaylight(current.sunriseUnix, current.sunsetUnix);

  // ✅ Update every 60s so progress "moves"
  const nowUnix = useNowUnix(60);

  const { progress, isDayValid, isDaytime } = useMemo(() => {
    const sr = current.sunriseUnix ?? 0;
    const ss = current.sunsetUnix ?? 0;
    if (!sr || !ss || ss <= sr) {
      return { progress: 0, isDayValid: false, isDaytime: false };
    }

    const p = clamp((nowUnix - sr) / (ss - sr), 0, 1);
    const daytime = nowUnix >= sr && nowUnix <= ss;

    return { progress: p, isDayValid: true, isDaytime: daytime };
  }, [current.sunriseUnix, current.sunsetUnix, nowUnix]);

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-slate-900 text-base font-bold">Sun &amp; Moon</h3>
          <p className="mt-1 text-xs text-slate-500">
            {isDayValid
              ? isDaytime
                ? "Daytime in progress"
                : "Night time"
              : "Sun data unavailable"}
          </p>
        </div>

        {/* Small pill (simple + premium feel) */}
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
          <Icon name="wb_twilight" className="text-[16px] text-slate-500" />
          {daylight}
        </div>
      </div>

      {/* Times */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <TimePill icon="wb_sunny" label="Sunrise" value={sunrise} />
        <TimePill icon="nights_stay" label="Sunset" value={sunset} />
      </div>

      {/* Progress */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
          <span>{sunrise}</span>
          <span>{sunset}</span>
        </div>

        <div className="relative mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
          {/* Track fill */}
          <div
            className={[
              "absolute inset-y-0 left-0",
              "bg-gradient-to-r",
              isDaytime
                ? "from-amber-300 to-orange-500"
                : "from-slate-300 to-slate-400",
            ].join(" ")}
            style={{ width: `${isDayValid ? progress * 100 : 0}%` }}
          />

          {/* Sun marker */}
          {isDayValid && (
            <div
              className={[
                "absolute top-1/2 -translate-y-1/2",
                "h-6 w-6 rounded-full border-4 border-white",
                "shadow-[0_8px_22px_rgba(0,0,0,0.08)]",
                isDaytime ? "bg-orange-500" : "bg-slate-400",
                "grid place-items-center",
              ].join(" ")}
              style={{ left: `calc(${progress * 100}% - 12px)` }}
              aria-label="Day progress"
            >
              <Icon name="wb_sunny" className="text-white text-[14px]" />
            </div>
          )}
        </div>

        {/* Bottom micro text */}
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-2">
            <span
              className={[
                "h-2 w-2 rounded-full",
                isDaytime ? "bg-orange-400" : "bg-slate-400",
              ].join(" ")}
            />
            {isDaytime ? "Sun is up" : "Sun is down"}
          </span>
        </div>
      </div>
    </section>
  );
}

/* ---------- Small UI helpers ---------- */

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
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white shadow-soft">
          <Icon name={icon} className="text-[16px] text-slate-600" />
        </span>
        {label}
      </div>
      <div className="mt-2 text-lg font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

/* ---------- Time + math ---------- */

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

function formatLocalTime(unix?: number, tzOffsetSec?: number) {
  if (!unix || tzOffsetSec === undefined) return "—";
  const ms = (unix + tzOffsetSec) * 1000;
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function calcDaylight(sunrise?: number, sunset?: number) {
  if (!sunrise || !sunset || sunset <= sunrise) return "—";
  const mins = Math.max(0, Math.round((sunset - sunrise) / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}
