import Icon from "../ui/Icon";
import type { DailyForecastVM } from "../../domain/weather/weather.types";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Unit = "c" | "f";

export default function SevenDayForecastCard({
  daily,
  unit,
}: {
  daily: DailyForecastVM[];
  unit: Unit;
}) {
  const toUnit = (c: number) => (unit === "f" ? c * (9 / 5) + 32 : c);

  const title =
    daily.length >= 7 ? "7-Day Forecast" : `${daily.length}-Day Forecast`;

  if (!daily?.length) {
    return (
      <div className="bg-white rounded-3xl shadow-soft border border-slate-50 p-8">
        <h3 className="text-slate-800 text-lg font-bold mb-3">
          Daily Forecast
        </h3>
        <p className="text-slate-500">No daily data.</p>
      </div>
    );
  }

  const chartData = daily.map((d) => ({
    day: d.dayLabel,
    min: Math.round(toUnit(d.minC)),
    max: Math.round(toUnit(d.maxC)),
  }));

  const mins = chartData.map((d) => d.min);
  const maxs = chartData.map((d) => d.max);

  const globalMin = Math.min(...mins);
  const globalMax = Math.max(...maxs);
  const pad = 2;

  return (
    <div className="bg-white rounded-3xl shadow-soft border border-slate-50 p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 text-lg font-bold">{title}</h3>
        <span className="text-slate-400 text-sm font-medium">
          {globalMin}° ~ {globalMax}° (°{unit.toUpperCase()})
        </span>
      </div>

      {/* CHART */}
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="6 6" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              domain={[globalMin - pad, globalMax + pad]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
              width={30}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgb(241 245 249)",
                boxShadow: "0 8px 30px rgba(15, 23, 42, 0.08)",
              }}
              labelStyle={{ fontWeight: 700, color: "rgb(51 65 85)" }}
              formatter={(value: any, name: any) => [
                `${value}°`,
                name === "max"
                  ? `Max (°${unit.toUpperCase()})`
                  : `Min (°${unit.toUpperCase()})`,
              ]}
            />

            {/* Max line */}
            <Line
              type="monotone"
              dataKey="max"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            {/* Min line */}
            <Line
              type="monotone"
              dataKey="min"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* STRIP */}
      <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
        {daily.map((d) => {
          const max = Math.round(toUnit(d.maxC));
          const min = Math.round(toUnit(d.minC));
          return (
            <div
              key={d.dayLabel}
              className="w-28 flex-shrink-0 flex flex-col items-center gap-2 rounded-2xl border border-slate-50 bg-slate-50/30 py-4 hover:bg-slate-50 transition-colors"
            >
              <p className="text-slate-500 text-sm font-semibold">
                {d.dayLabel}
              </p>
              <Icon name={d.iconName} className="text-slate-500 text-3xl" />
              <p className="text-slate-800 text-sm font-bold">
                {max}°{" "}
                <span className="text-slate-400 font-semibold">/ {min}°</span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
