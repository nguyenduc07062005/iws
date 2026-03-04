import Icon from "../ui/Icon";
import type { HourlyForecastVM } from "../../domain/weather/weather.types";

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

type Props = {
  hourly: HourlyForecastVM[];
  unit: Unit;
};

export default function HourlyForecastCard({ hourly, unit }: Props) {
  const toUnit = (c: number) => (unit === "f" ? c * (9 / 5) + 32 : c);

  const temps = hourly.map((h) => Math.round(toUnit(h.tempC)));
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const pad = 2;

  const chartData = hourly.map((h) => ({
    time: h.timeLabel,
    temp: Math.round(toUnit(h.tempC)),
  }));

  return (
    <div className="bg-white rounded-3xl shadow-soft border border-slate-50 p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 text-lg font-bold">Hourly Forecast</h3>
        <span className="text-slate-400 text-sm font-medium">
          °{unit.toUpperCase()}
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
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              domain={[minT - pad, maxT + pad]}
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
              formatter={(value: any) => [
                `${value}°`,
                `Temp (°${unit.toUpperCase()})`,
              ]}
            />
            <Line
              type="monotone"
              dataKey="temp"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* STRIP */}
      <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
        {hourly.map((h) => {
          const t = Math.round(toUnit(h.tempC));
          return (
            <div
              key={h.timeLabel}
              className="w-24 flex-shrink-0 flex flex-col items-center gap-2 rounded-2xl border border-slate-50 bg-slate-50/30 py-4 hover:bg-slate-50 transition-colors"
            >
              <p className="text-slate-400 text-sm font-medium">
                {h.timeLabel}
              </p>
              <Icon name={h.iconName} className="text-slate-500 text-3xl" />
              <p className="text-slate-800 text-lg font-bold">{t}°</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
