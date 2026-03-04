import Icon from "../ui/Icon";
import type { CurrentWeatherVM } from "../../domain/weather/weather.types";

type Unit = "c" | "f";

export default function MetricsGrid({
  current,
  unit,
}: {
  current: CurrentWeatherVM;
  unit: Unit;
}) {
  const feels = formatTemp(current.feelsLikeC, unit);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      <MetricCard
        title="FEELS LIKE"
        value={`${feels}°`}
        subtitle={`Perceived temp • °${unit.toUpperCase()}`}
        iconName="device_thermostat"
        iconBg="bg-blue-100"
        iconColor="text-blue-600"
      />

      <MetricCard
        title="HUMIDITY"
        value={`${Math.round(current.humidity)}%`}
        subtitle="Humid"
        iconName="water_drop"
        iconBg="bg-indigo-100"
        iconColor="text-indigo-600"
      />

      <MetricCard
        title="WIND"
        value={`${Math.round(current.windKmh)} km/h`}
        subtitle={`Direction: ${degToCardinal(current.windDeg)}`}
        iconName="air"
        iconBg="bg-emerald-100"
        iconColor="text-emerald-600"
      />

      <MetricCard
        title="CONDITION"
        value={capitalize(current.description)}
        subtitle="Now"
        iconName={current.iconName ?? "cloud"}
        iconBg="bg-slate-100"
        iconColor="text-slate-700"
      />
    </div>
  );
}

function MetricCard(props: {
  title: string;
  value: string;
  subtitle: string;
  iconName: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-50 flex flex-col gap-3 hover:shadow-lg transition-all group">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm font-bold uppercase tracking-wide">
          {props.title}
        </p>
        <div
          className={`w-8 h-8 rounded-full ${props.iconBg} flex items-center justify-center`}
        >
          <Icon
            name={props.iconName}
            className={`${props.iconColor} text-[18px]`}
          />
        </div>
      </div>

      <div>
        <p className="text-slate-800 text-3xl font-bold">{props.value}</p>
        <p className="text-slate-400 text-xs mt-2 font-medium">
          {props.subtitle}
        </p>
      </div>
    </div>
  );
}

function formatTemp(tempC: number, unit: Unit) {
  if (unit === "f") return Math.round(tempC * (9 / 5) + 32);
  return Math.round(tempC);
}

function degToCardinal(deg?: number) {
  if (deg === undefined) return "—";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round(deg / 45) % 8;
  return dirs[idx];
}

function capitalize(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
