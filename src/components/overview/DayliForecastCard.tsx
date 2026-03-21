import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyForecastVM } from "../../domain/weather/weather.types";
import { toDisplayTemp, unitSuffix, type Unit } from "../../utils/unit";
import { useTheme } from "../layout/layout-context";
import Icon from "../ui/Icon";

type Props = {
  daily: DailyForecastVM[];
  unit: Unit;
};

export default function SevenDayForecastCard({ daily, unit }: Props) {
  const { theme } = useTheme();

  if (!daily.length) {
    return (
      <div className="relative overflow-hidden rounded-[2rem] p-5 sm:p-6 lg:p-8 transition-all duration-500 bg-white/70 dark:bg-slate-800/50 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
        <h3 className="mb-3 text-lg font-bold text-slate-800 dark:text-white">
          Daily Forecast
        </h3>
        <p className="text-slate-500 dark:text-slate-200">No daily data.</p>
      </div>
    );
  }

  const chartData = daily.map((item) => ({
    day: item.dayLabel,
    min: toDisplayTemp(item.minC, unit),
    max: toDisplayTemp(item.maxC, unit),
  }));

  const mins = chartData.map((item) => item.min);
  const maxs = chartData.map((item) => item.max);
  const globalMin = Math.min(...mins);
  const globalMax = Math.max(...maxs);
  const pad = 2;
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
    <div className="relative overflow-hidden rounded-[2rem] p-5 sm:p-6 lg:p-8 transition-all duration-500 hover:shadow-[0_25px_50px_-20px_rgba(99,102,241,0.15)] dark:hover:shadow-[0_25px_50px_-20px_rgba(0,0,0,0.5)] bg-white/70 dark:bg-slate-800/50 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
      <div className="relative mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="mt-2 text-xl font-black tracking-tight text-slate-900 dark:text-white">
            8-Day Outlook
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-200">
            High and low temperatures with rain chance
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 dark:bg-indigo-900/55 dark:text-indigo-200">
          <Icon name="calendar_month" className="text-[16px]" />
          {globalMin}
          {unitSuffix(unit)} to {globalMax}
          {unitSuffix(unit)}
        </span>
      </div>

      <div className="h-40 w-full rounded-[1.75rem] bg-gradient-to-b from-indigo-50/50 via-white/40 to-white/60 p-3 dark:from-slate-800/50 dark:via-slate-800/40 dark:to-slate-900/50 sm:h-44 sm:p-4 border border-white/40 dark:border-white/5 backdrop-blur-md shadow-inner">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="daily-high-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
              <linearGradient id="daily-low-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="6 6" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: axisColor }}
            />
            <YAxis
              domain={[globalMin - pad, globalMax + pad]}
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
              formatter={(value, name) => [
                `${value}${unitSuffix(unit)}`,
                name === "max"
                  ? `High (${unitSuffix(unit)})`
                  : `Low (${unitSuffix(unit)})`,
              ]}
            />
            <Line
              type="monotone"
              dataKey="max"
              stroke="url(#daily-high-stroke)"
              strokeWidth={3.5}
              dot={{ r: 3.5, strokeWidth: 0, fill: "#fb7185" }}
              activeDot={{ r: 5.5, strokeWidth: 0, fill: "#f97316" }}
            />
            <Line
              type="monotone"
              dataKey="min"
              stroke="url(#daily-low-stroke)"
              strokeWidth={3.5}
              dot={{ r: 3.5, strokeWidth: 0, fill: "#38bdf8" }}
              activeDot={{ r: 5.5, strokeWidth: 0, fill: "#6366f1" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 overflow-x-auto pb-2">
        <div className="grid min-w-max grid-flow-col auto-cols-[7.5rem] gap-3 sm:min-w-0 sm:grid-flow-row sm:auto-cols-auto sm:grid-cols-4 xl:grid-cols-8">
          {daily.map((item) => {
            const max = toDisplayTemp(item.maxC, unit);
            const min = toDisplayTemp(item.minC, unit);

            return (
              <div
                key={item.dayLabel}
                className="relative overflow-hidden rounded-[1.6rem] bg-gradient-to-b from-white/80 via-indigo-50/60 to-sky-50/50 px-3 py-4 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 dark:from-slate-800/80 dark:via-slate-800/60 dark:to-slate-900/60 dark:hover:border-indigo-700 border border-white/60 dark:border-white/5 backdrop-blur-md shadow-sm hover:shadow-md"
              >
                <p className="text-center text-sm font-bold text-slate-700 dark:text-slate-200">
                  {item.dayLabel}
                </p>
                <div className="mt-3 flex justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-[1.1rem] bg-white/70 text-indigo-500 shadow-sm border border-white/40 dark:border-white/5 dark:bg-slate-700/50 dark:text-indigo-300">
                    <Icon name={item.iconName} className="text-[1.7rem] drop-shadow-sm" />
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-2 text-center">
                  <div className="rounded-[1.1rem] bg-blue-50/80 px-3 py-2 dark:bg-blue-900/30 border border-white/50 dark:border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500/90 dark:text-blue-300/80">
                      Low
                    </p>
                    <p className="mt-1 text-sm font-black text-blue-700 dark:text-blue-100">
                      {min}
                      {unitSuffix(unit)}
                    </p>
                  </div>
                  <div className="rounded-[1.1rem] bg-rose-50/80 px-3 py-2 dark:bg-rose-900/25 border border-white/50 dark:border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500/90 dark:text-rose-300/80">
                      High
                    </p>
                    <p className="mt-1 text-sm font-black text-rose-700 dark:text-rose-100">
                      {max}
                      {unitSuffix(unit)}
                    </p>
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600/90 dark:text-indigo-300/80 mt-1">
                    {item.precipChancePct ?? 0}% rain
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
