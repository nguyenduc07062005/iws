import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import SuggestionCards from "./SuggestionCards";

export default function LifestyleAdviceSection({
  current,
}: {
  current: CurrentWeatherVM;
}) {
  return (
    <div className="bg-white rounded-3xl shadow-soft border border-slate-50 p-8">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="text-slate-800 text-lg font-bold">Lifestyle Advice</h3>
          <p className="text-slate-500 text-sm mt-1 leading-relaxed">
            Recommendations are generated from current weather conditions
            (temperature, UV, AQI, wind and humidity).
          </p>
        </div>
      </div>

      <SuggestionCards current={current} />
    </div>
  );
}
