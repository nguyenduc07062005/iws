import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import SuggestionCards from "./SuggestionCards";

export default function LifestyleAdviceSection({
  current,
}: {
  current: CurrentWeatherVM;
}) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] p-5 sm:p-6 lg:p-8 transition-all duration-500 bg-white/70 dark:bg-slate-800/50 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
      <div className="absolute inset-x-6 top-0 h-1 rounded-b-full bg-gradient-to-r from-amber-400 to-orange-500" />
      <div className="relative mb-6 flex items-start justify-between gap-4">
        <div>
          <h3 className="mt-2 text-xl font-black tracking-tight text-slate-900 dark:text-white">
            Lifestyle Advice
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-300">
            Recommendations are generated from current weather conditions,
            including temperature, UV, AQI, wind, and humidity.
          </p>
        </div>
      </div>

      <SuggestionCards current={current} />
    </div>
  );
}
