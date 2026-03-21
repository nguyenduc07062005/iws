import type { CurrentWeatherVM } from "../../domain/weather/weather.types";
import Icon from "../ui/Icon";

type Advice = {
  title: string;
  subtitle: string;
  detail: string;
  action: string;
  icon: string;
  tone: "good" | "warn" | "bad";
};

export default function SuggestionCards({
  current,
}: {
  current: CurrentWeatherVM;
}) {
  const advices = buildAdvice(current);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
      {advices.map((advice) => {
        const tone = toneStyles(advice.tone);

        return (
          <div
            key={advice.title}
            className="relative overflow-hidden rounded-[1.8rem] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_45px_-30px_rgba(37,99,235,0.18)] bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-white/50 dark:border-white/5 shadow-sm"
          >
            <div
              className={`absolute bottom-0 left-0 top-0 w-1.5 rounded-r-full bg-gradient-to-b ${tone.accent}`}
            />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tone.iconSurface}`}
              >
                <Icon name={advice.icon} className="text-3xl" />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                      {advice.title}
                    </p>
                    <p className={`mt-1 text-sm font-semibold ${tone.subtitle}`}>
                      {advice.subtitle}
                    </p>
                  </div>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${tone.badge}`}
                  >
                    {tone.badgeLabel}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300/90">
                  {advice.detail}
                </p>

                <div
                  className={`mt-4 inline-flex items-center gap-2 rounded-2xl border px-3 py-2 ${tone.action}`}
                >
                  <Icon name="task_alt" className="text-[18px]" />
                  <p className="text-sm font-semibold">{advice.action}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function buildAdvice(current: CurrentWeatherVM): Advice[] {
  const list: Advice[] = [];
  const temp = current.tempC ?? 0;
  const feels = current.feelsLikeC ?? temp;
  const humidity = current.humidity ?? 0;
  const wind = current.windKmh ?? 0;
  const uv = current.uvIndex;

  if (temp >= 33 || feels >= 35) {
    list.push({
      title: "Heat & Hydration",
      subtitle: "Hot conditions can increase dehydration and fatigue.",
      detail:
        "Higher temperatures and humidity slow the body's cooling process and increase sweat loss.",
      action: "Drink water often and reduce outdoor activity from 11:00 to 15:00.",
      icon: "water_full",
      tone: "warn",
    });
  } else if (temp <= 16 || feels <= 14) {
    list.push({
      title: "Keep Warm",
      subtitle: "Cool weather can feel colder than expected.",
      detail:
        "Lower temperatures combined with wind can make the body lose heat faster.",
      action: "Wear a light jacket and protect your neck if you go outside.",
      icon: "checkroom",
      tone: "warn",
    });
  } else {
    list.push({
      title: "Good Outdoor Window",
      subtitle: "The temperature is comfortable for light outdoor activity.",
      detail:
        "Mild weather lowers heat stress and makes walking or exercise easier to sustain.",
      action: "A short walk or easy workout should feel comfortable right now.",
      icon: "directions_run",
      tone: "good",
    });
  }

  if (humidity >= 75) {
    list.push({
      title: "High Humidity",
      subtitle: "The air may feel sticky and heavier than the temperature suggests.",
      detail:
        "High humidity slows evaporation, making it harder for sweat to cool your body.",
      action: "Wear breathable clothing and take breaks if you feel overheated.",
      icon: "humidity_high",
      tone: "warn",
    });
  } else if (humidity <= 35) {
    list.push({
      title: "Dry Air",
      subtitle: "Low humidity may dry your skin and throat.",
      detail:
        "Dry air increases moisture loss, especially in air-conditioned spaces.",
      action: "Drink water regularly and use moisturizer or lip balm if needed.",
      icon: "airwave",
      tone: "warn",
    });
  } else {
    list.push({
      title: "Comfortable Humidity",
      subtitle: "Humidity is in a balanced range.",
      detail:
        "Moderate humidity supports normal cooling and generally feels easier to breathe in.",
      action: "Conditions are suitable for study, commuting, and daily routines.",
      icon: "spa",
      tone: "good",
    });
  }

  if (wind >= 35) {
    list.push({
      title: "Strong Wind",
      subtitle: "Windy conditions can affect comfort and outdoor safety.",
      detail:
        "Stronger gusts can impact balance and may carry dust or pollen through the air.",
      action: "Choose safer routes and consider eye or face protection if needed.",
      icon: "cyclone",
      tone: "bad",
    });
  } else if (wind >= 20) {
    list.push({
      title: "Breezy Weather",
      subtitle: "A steady breeze can make the air feel cooler.",
      detail:
        "Wind helps with cooling, but it may feel noticeably colder during the evening.",
      action: "Bring a light outer layer if you plan to stay outside for long.",
      icon: "air",
      tone: "good",
    });
  } else {
    list.push({
      title: "Calm Wind",
      subtitle: "Low wind means more stable conditions.",
      detail:
        "Calmer air is usually comfortable, though it can make hot weather feel warmer.",
      action: "Move to a shaded area with better ventilation if it starts to feel hot.",
      icon: "air",
      tone: "good",
    });
  }

  if (typeof uv === "number") {
    const tone: Advice["tone"] = uv >= 8 ? "bad" : uv >= 6 ? "warn" : "good";
    const level =
      uv >= 11
        ? "Extreme"
        : uv >= 8
          ? "Very High"
          : uv >= 6
            ? "High"
            : uv >= 3
              ? "Moderate"
              : "Low";

    list[list.length - 1] = {
      title: "UV Protection",
      subtitle: `UV index ${uv} is ${level.toLowerCase()}.`,
      detail:
        uv >= 6
          ? "High UV can affect skin quickly even when the sky is not fully clear."
          : "UV is manageable, but protection remains useful during long outdoor sessions.",
      action:
        uv >= 6
          ? "Use sunscreen, sunglasses, and avoid direct sun around midday."
          : "If you stay outside for more than 30 minutes, consider sunscreen or a cap.",
      icon: "wb_sunny",
      tone,
    };
  }

  return list.slice(0, 4);
}

function toneStyles(tone: Advice["tone"]) {
  if (tone === "good") {
    return {
      accent: "from-emerald-400 to-green-500",
      iconSurface:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-200",
      subtitle: "text-emerald-700 dark:text-emerald-200",
      action:
        "border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100",
      badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-100",
      badgeLabel: "Stable",
    };
  }

  if (tone === "warn") {
    return {
      accent: "from-amber-400 to-orange-500",
      iconSurface:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-200",
      subtitle: "text-amber-700 dark:text-amber-200",
      action:
        "border-amber-100 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100",
      badge: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-100",
      badgeLabel: "Caution",
    };
  }

  return {
    accent: "from-rose-500 to-red-600",
    iconSurface:
      "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-200",
    subtitle: "text-rose-700 dark:text-rose-200",
    action:
      "border-rose-100 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-100",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-100",
    badgeLabel: "Alert",
  };
}
