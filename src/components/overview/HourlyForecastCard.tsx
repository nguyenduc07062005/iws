import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HourlyForecastVM } from "../../domain/weather/weather.types";
import { toDisplayTemp, unitSuffix, type Unit } from "../../utils/unit";
import { useTheme } from "../layout/layout-context";
import Icon from "../ui/Icon";

type Props = {
  hourly: HourlyForecastVM[];
  unit: Unit;
};

export default function HourlyForecastCard({ hourly, unit }: Props) {
  const { theme } = useTheme();
  const temps = hourly.map((item) => toDisplayTemp(item.tempC, unit));
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const pad = 2;
  const chartData = hourly.map((item) => ({
    time: item.timeLabel,
    temp: toDisplayTemp(item.tempC, unit),
  }));

  const axisColor = theme === "dark" ? "#cbd5e1" : "#64748b";
  const axisSoftColor = theme === "dark" ? "#94a3b8" : "#94a3b8";
  const gridColor =
    theme === "dark" ? "rgba(148,163,184,0.24)" : "rgba(148,163,184,0.22)";
  const tooltipStyle =
    theme === "dark"
      ? {
          borderRadius: 16,
          border: "1px solid rgba(100,116,139,0.92)",
          background: "rgba(30,41,59,0.97)",
          boxShadow: "0 18px 45px -24px rgba(2,6,23,0.7)",
          color: "#f8fafc",
        }
      : {
          borderRadius: 16,
          border: "1px solid rgba(255,255,255,0.78)",
          background: "rgba(255,255,255,0.96)",
          boxShadow: "0 18px 45px -24px rgba(15,23,42,0.32)",
          color: "#334155",
        };

  return (
    <div className="relative overflow-hidden rounded-[2rem] p-5 sm:p-6 lg:p-8 transition-all duration-500 hover:shadow-[0_25px_50px_-20px_rgba(14,165,233,0.15)] dark:hover:shadow-[0_25px_50px_-20px_rgba(0,0,0,0.5)] bg-white/70 dark:bg-slate-800/50 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
      <div className="relative mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="mt-2 text-xl font-black tracking-tight text-slate-900 dark:text-white">
            Hourly Outlook
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-200">
            Temperature trend with precipitation chance
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700 dark:bg-sky-900/55 dark:text-sky-200">
          <Icon name="schedule" className="text-[16px]" />
          {unitSuffix(unit)}
        </span>
      </div>

      <div className="h-40 w-full rounded-[1.75rem] bg-gradient-to-b from-sky-50/50 via-white/40 to-white/60 p-3 dark:from-slate-800/50 dark:via-slate-800/40 dark:to-slate-900/50 sm:h-44 sm:p-4 border border-white/40 dark:border-white/5 backdrop-blur-md shadow-inner">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="hourly-temp-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="6 6" />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: axisColor }}
            />
            <YAxis
              domain={[minTemp - pad, maxTemp + pad]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: axisSoftColor }}
              width={30}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={{
                fontWeight: 800,
                color: theme === "dark" ? "#f8fafc" : "#334155",
              }}
              formatter={(value) => [
                `${value}${unitSuffix(unit)}`,
                `Temp (${unitSuffix(unit)})`,
              ]}
            />
            <Line
              type="monotone"
              dataKey="temp"
              stroke="url(#hourly-temp-stroke)"
              strokeWidth={3.5}
              dot={{ r: 3.5, strokeWidth: 0, fill: "#38bdf8" }}
              activeDot={{ r: 5.5, strokeWidth: 0, fill: "#2563eb" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 overflow-x-auto pb-2">
        <div className="grid min-w-max grid-flow-col auto-cols-[6rem] gap-3 sm:min-w-0 sm:grid-flow-row sm:auto-cols-auto sm:grid-cols-4 lg:grid-cols-8">
          {hourly.map((item) => {
            const temp = toDisplayTemp(item.tempC, unit);

            return (
              <div
                key={item.timeLabel}
                className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-white/80 to-sky-50/80 px-3 py-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 dark:from-slate-800/80 dark:to-slate-900/80 dark:hover:border-sky-700 sm:px-2 md:py-4 border border-white/60 dark:border-white/5 backdrop-blur-md shadow-sm hover:shadow-md"
              >
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-300 sm:text-sm">
                  {item.timeLabel}
                </p>
                <div className="mt-2 flex justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-sky-50/80 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300 shadow-sm border border-white/40 dark:border-white/5">
                    <Icon
                      name={item.iconName}
                      className="text-2xl sm:text-[1.8rem] drop-shadow-sm"
                    />
                  </span>
                </div>
                <p className="mt-3 text-base font-black text-slate-800 dark:text-white/95 sm:text-lg">
                  {temp}
                  {unitSuffix(unit)}
                </p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-sky-600/90 dark:text-sky-300/80">
                  {item.precipChancePct ?? 0}% rain
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
