import Icon from "../ui/Icon";
import type { CurrentWeatherVM } from "../../domain/weather/weather.types";

export default function AirQualityCard({
  current,
}: {
  current: CurrentWeatherVM;
}) {
  const idx = current.aqiUsEpa;
  const label = aqiLabel(idx);

  return (
    <div className="bg-white rounded-3xl shadow-soft border border-slate-50 p-8 md:p-10">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-slate-800 text-lg font-bold">Air Quality</h3>
        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-500">
          <Icon name="air" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-start">
        {/* LEFT */}
        <div>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            US EPA Index
          </p>

          <div className="mt-3 flex items-end gap-3">
            <p className="text-slate-800 text-5xl font-bold leading-none">
              {idx ?? "—"}
            </p>
          </div>

          <span className="inline-flex mt-4 px-4 py-2 rounded-2xl text-sm font-bold bg-slate-100 text-slate-700">
            {label}
          </span>
        </div>

        {/* RIGHT */}
        <div className="sm:text-right">
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-6">
            <MetricLine label="PM2.5" value={fmt(current.pm25)} />
            <MetricLine label="PM10" value={fmt(current.pm10)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
        {label}
      </p>
      <p className="text-slate-800 text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function fmt(v?: number) {
  return v === undefined ? "—" : `${Math.round(v)} µg/m³`;
}

// WeatherAPI us-epa-index: 1..6
function aqiLabel(idx?: number) {
  switch (idx) {
    case 1:
      return "Good";
    case 2:
      return "Moderate";
    case 3:
      return "Unhealthy (Sensitive)";
    case 4:
      return "Unhealthy";
    case 5:
      return "Very Unhealthy";
    case 6:
      return "Hazardous";
    default:
      return "No data";
  }
}
