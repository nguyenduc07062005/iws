import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import Icon from "../ui/Icon";

/**
 * Component hiển thị Chỉ số Chất lượng Không khí (AQI).
 * Sử dụng Glassmorphism và hiển thị các thông số PM2.5, PM10 chi tiết.
 */
export default function AirQualityCard({
  current,
}: {
  /** Dữ liệu thời tiết hiện tại chứa thông tin AQI */
  current: CurrentWeatherVM;
}) {
  const index = current.aqiUsEpa;
  const tone = aqiTone(index);

  return (
    <div className="relative overflow-hidden rounded-[2rem] p-5 sm:p-6 lg:p-8 transition-all duration-500 bg-white/70 dark:bg-slate-800/50 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
      <div className="relative mb-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-emerald-500 dark:text-emerald-200">
            Environment
          </p>
          <h3 className="mt-2 text-xl font-black tracking-tight text-slate-900 dark:text-white">
            Air Quality
          </h3>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${tone.iconWrap}`}
        >
          <Icon name="air" className="text-[22px]" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1.15fr_0.85fr] sm:items-start">
        <div className={`rounded-[1.7rem] border px-4 py-4 ${tone.panelClass}`}>
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300/80">
            US EPA Index
          </p>
          <div className="mt-3 flex items-end gap-3">
            <p className="text-5xl font-black leading-none text-slate-900 dark:text-white">
              {index ?? "-"}
            </p>
          </div>
          <span
            className={`mt-4 inline-flex rounded-full px-4 py-2 text-sm font-black ${tone.badgeClass}`}
          >
            {tone.label}
          </span>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-200/90">
            {tone.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-1 sm:text-right">
          <MetricLine
            label="PM2.5"
            value={formatMetric(current.pm25)}
            accent="from-violet-500 to-fuchsia-500"
          />
          <MetricLine
            label="PM10"
            value={formatMetric(current.pm10)}
            accent="from-cyan-500 to-blue-500"
          />
        </div>
      </div>
    </div>
  );
}

function MetricLine({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-[1.4rem] bg-gradient-to-b from-white/80 to-slate-50/60 px-4 py-4 dark:from-slate-800/80 dark:to-slate-700/60 border border-white/60 dark:border-white/5 backdrop-blur-md shadow-sm">
      <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${accent}`} />
      <p className="mt-3 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-300/70">
        {label}
      </p>
      <p className="mt-2 text-xl font-black text-slate-900 dark:text-white sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

function formatMetric(value?: number) {
  return value === undefined ? "-" : `${Math.round(value)} ug/m3`;
}

function aqiTone(index?: number) {
  if (index === 1) {
    return {
      label: "Good",
      description: "Air quality is comfortable for most outdoor activities.",
      iconWrap: "from-emerald-500 to-green-500",
      panelClass:
        "border-emerald-100 bg-emerald-50/85 dark:border-emerald-800 dark:bg-emerald-800/35",
      badgeClass: "bg-emerald-500 text-white",
    };
  }
  if (index === 2) {
    return {
      label: "Moderate",
      description: "Sensitive users may prefer shorter outdoor exposure.",
      iconWrap: "from-amber-400 to-orange-500",
      panelClass:
        "border-amber-100 bg-amber-50/90 dark:border-amber-800 dark:bg-amber-800/35",
      badgeClass: "bg-amber-500 text-white",
    };
  }
  if (index === 3) {
    return {
      label: "Sensitive",
      description: "People with respiratory issues should reduce outdoor time.",
      iconWrap: "from-orange-500 to-rose-500",
      panelClass:
        "border-orange-100 bg-orange-50/90 dark:border-orange-800 dark:bg-orange-800/35",
      badgeClass: "bg-orange-500 text-white",
    };
  }
  if (index === 4 || index === 5 || index === 6) {
    return {
      label: "Poor",
      description: "Outdoor activity should be limited until conditions improve.",
      iconWrap: "from-rose-500 to-red-600",
      panelClass:
        "border-rose-100 bg-rose-50/90 dark:border-rose-800 dark:bg-rose-800/35",
      badgeClass: "bg-rose-600 text-white",
    };
  }

  return {
    label: "No data",
    description: "The AQI provider did not return enough air quality data.",
    iconWrap: "from-slate-500 to-slate-700",
      panelClass:
        "border-slate-100 bg-slate-50/85 dark:border-slate-700 dark:bg-slate-700/70",
    badgeClass: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100",
  };
}
