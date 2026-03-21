import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import { toDisplayTemp, unitSuffix, type Unit } from "../../utils/unit";
import Icon from "../ui/Icon";

type Props = {
  current: CurrentWeatherVM;
  unit: Unit;
};

type CardTone = {
  title: string;
  value: string;
  subtitle: string;
  iconName: string;
  accent: string;
  iconSurface: string;
  tint: string;
  glow: string;
};

export default function MetricsGrid({ current, unit }: Props) {
  const feels = toDisplayTemp(current.feelsLikeC, unit);

  const cards: CardTone[] = [
    {
      title: "Feels Like",
      value: `${feels}${unitSuffix(unit)}`,
      subtitle: `Perceived temperature ${unitSuffix(unit)}`,
      iconName: "device_thermostat",
      accent: "from-amber-400 via-orange-400 to-rose-500",
      iconSurface:
        "bg-orange-50/95 text-orange-600 dark:bg-orange-500/15 dark:text-orange-200",
      tint:
        "from-white via-orange-50/75 to-rose-50/55 dark:from-slate-900/88 dark:via-orange-500/10 dark:to-slate-900/80",
      glow: "bg-orange-300/25 dark:bg-orange-400/14",
    },
    {
      title: "Humidity",
      value: `${Math.round(current.humidity)}%`,
      subtitle: "Relative humidity",
      iconName: "water_drop",
      accent: "from-sky-400 via-blue-500 to-cyan-500",
      iconSurface:
        "bg-sky-50/95 text-sky-600 dark:bg-sky-500/15 dark:text-sky-200",
      tint:
        "from-white via-sky-50/70 to-cyan-50/55 dark:from-slate-900/88 dark:via-sky-500/10 dark:to-slate-900/80",
      glow: "bg-sky-300/25 dark:bg-sky-400/14",
    },
    {
      title: "Wind",
      value: `${Math.round(current.windKmh)} km/h`,
      subtitle: `Direction ${degToCardinal(current.windDeg)}`,
      iconName: "air",
      accent: "from-emerald-400 via-teal-400 to-cyan-500",
      iconSurface:
        "bg-emerald-50/95 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-200",
      tint:
        "from-white via-emerald-50/65 to-cyan-50/50 dark:from-slate-900/88 dark:via-emerald-500/10 dark:to-slate-900/80",
      glow: "bg-emerald-300/25 dark:bg-emerald-400/14",
    },
    {
      title: "Pressure",
      value:
        current.pressureHpa === undefined ? "-" : `${current.pressureHpa} hPa`,
      subtitle: "Atmospheric pressure",
      iconName: "compress",
      accent: "from-violet-400 via-indigo-500 to-blue-500",
      iconSurface:
        "bg-violet-50/95 text-violet-600 dark:bg-violet-500/15 dark:text-violet-200",
      tint:
        "from-white via-violet-50/70 to-indigo-50/55 dark:from-slate-900/88 dark:via-violet-500/10 dark:to-slate-900/80",
      glow: "bg-violet-300/25 dark:bg-violet-400/14",
    },
    {
      title: "Visibility",
      value:
        current.visibilityKm === undefined ? "-" : `${current.visibilityKm} km`,
      subtitle: "Horizontal visibility",
      iconName: "visibility",
      accent: "from-cyan-400 via-sky-500 to-blue-500",
      iconSurface:
        "bg-cyan-50/95 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-200",
      tint:
        "from-white via-cyan-50/70 to-sky-50/55 dark:from-slate-900/88 dark:via-cyan-500/10 dark:to-slate-900/80",
      glow: "bg-cyan-300/25 dark:bg-cyan-400/14",
    },
    {
      title: "Cloud Cover",
      value:
        current.cloudCoverPct === undefined ? "-" : `${current.cloudCoverPct}%`,
      subtitle: "Sky coverage now",
      iconName: current.iconName || "cloud",
      accent: "from-slate-400 via-slate-500 to-slate-600",
      iconSurface:
        "bg-slate-100/95 text-slate-600 dark:bg-slate-500/15 dark:text-slate-100",
      tint:
        "from-white via-slate-50/80 to-slate-100/55 dark:from-slate-900/88 dark:via-slate-500/10 dark:to-slate-900/80",
      glow: "bg-slate-300/25 dark:bg-slate-300/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 xl:gap-5">
      {cards.map((card) => (
        <MetricCard key={card.title} {...card} />
      ))}
    </div>
  );
}

function MetricCard(props: CardTone) {
  return (
    <article
      className={[
        "group relative overflow-hidden rounded-[2rem] border border-slate-200/75 p-5 shadow-[0_24px_60px_-36px_rgba(15,23,42,0.18)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-34px_rgba(37,99,235,0.22)] dark:border-white/10 dark:shadow-[0_24px_60px_-36px_rgba(2,6,23,0.58)] sm:p-6",
        `bg-gradient-to-br ${props.tint}`,
      ].join(" ")}
    >
      <div
        className={`absolute inset-x-6 top-0 h-1 rounded-b-full bg-gradient-to-r ${props.accent}`}
      />
      <div
        className={`absolute -right-6 top-4 h-24 w-24 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-95 ${props.glow}`}
      />
      <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-slate-200/70 via-slate-200/25 to-transparent dark:from-white/10 dark:via-white/5 dark:to-transparent" />

      <div className="relative flex min-h-[170px] flex-col sm:min-h-[176px]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-white/68 sm:text-[13px]">
              {props.title}
            </p>
            <p className="mt-2 max-w-[15rem] text-[15px] font-medium leading-relaxed text-slate-500 dark:text-white/76 sm:text-base">
              {props.subtitle}
            </p>
          </div>

          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.15rem] border border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] ${props.iconSurface}`}
          >
            <Icon name={props.iconName} className="text-[21px]" />
          </div>
        </div>

        <div className="mt-8">
          <p className="text-[2.45rem] font-black tracking-[-0.05em] text-slate-900 dark:text-white sm:text-[2.75rem]">
            {props.value}
          </p>
        </div>
      </div>
    </article>
  );
}

function degToCardinal(deg?: number) {
  if (deg === undefined) {
    return "-";
  }

  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return directions[Math.round(deg / 45) % 8];
}
