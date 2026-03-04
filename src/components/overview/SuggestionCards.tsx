import Icon from "../ui/Icon";
import type { CurrentWeatherVM } from "../../domain/weather/weather.types";

type Advice = {
  title: string;
  subtitle: string; // 1 dòng tóm tắt
  detail: string; // 1-2 dòng giải thích "why"
  action: string; // 1 dòng "làm gì"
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {advices.map((a) => (
        <div
          key={a.title}
          className="bg-white rounded-3xl shadow-soft border border-slate-50 p-5 hover:shadow-lg transition-all cursor-pointer group hover:-translate-y-1"
        >
          <div className="flex items-start gap-5">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm transition-all ${toneBox(
                a.tone,
              )}`}
            >
              <Icon name={a.icon} className="text-3xl" />
            </div>

            <div className="flex-1">
              <p className="text-slate-800 text-lg font-bold">{a.title}</p>
              <p className="text-slate-600 text-sm font-semibold mt-1">
                {a.subtitle}
              </p>

              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                {a.detail}
              </p>

              <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2">
                <Icon name="task_alt" className="text-slate-500 text-[18px]" />
                <p className="text-slate-700 text-sm font-medium">{a.action}</p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function buildAdvice(c: CurrentWeatherVM): Advice[] {
  const list: Advice[] = [];

  // Helpers (an toàn nếu data thiếu)
  const temp = c.tempC ?? 0;
  const feels = c.feelsLikeC ?? temp;
  const hum = c.humidity ?? 0;
  const wind = c.windKmh ?? 0;
  const uv = c.uvIndex; // có thể undefined nếu chưa fetch được

  // 1) Heat / Cold (độ ưu tiên cao)
  if (temp >= 33 || feels >= 35) {
    list.push({
      title: "Heat & Hydration",
      subtitle: "Hot conditions — risk of dehydration and fatigue.",
      detail:
        "High temperature (and feels-like) increases sweating. If humidity is also high, your body cools down slower.",
      action:
        "Drink water regularly, rest in shade, avoid 11:00–15:00 outdoor activity.",
      icon: "water_full",
      tone: "warn",
    });
  } else if (temp <= 16 || feels <= 14) {
    list.push({
      title: "Keep Warm",
      subtitle: "Cool weather — you may feel cold quickly.",
      detail:
        "Lower temperature and wind can make the air feel colder than it looks (wind chill effect).",
      action: "Wear a light jacket and keep your neck warm if going outside.",
      icon: "checkroom",
      tone: "warn",
    });
  } else {
    list.push({
      title: "Great for Outdoors",
      subtitle:
        "Comfortable temperature — pleasant for walking or light exercise.",
      detail:
        "Mild temperature reduces heat stress and helps you stay active longer without getting tired too fast.",
      action: "Try a 20–30 minute walk or gentle workout outdoors.",
      icon: "directions_run",
      tone: "good",
    });
  }

  // 2) Humidity comfort
  if (hum >= 75) {
    list.push({
      title: "High Humidity",
      subtitle: "Sticky air — you may feel heavy and sleepy.",
      detail:
        "When humidity is high, sweat evaporates slower, so your body cools down less effectively.",
      action:
        "Wear breathable clothes and take breaks if you feel dizzy or tired.",
      icon: "humidity_high",
      tone: "warn",
    });
  } else if (hum <= 35) {
    list.push({
      title: "Dry Air",
      subtitle: "Low humidity — skin and throat can feel dry.",
      detail:
        "Dry air increases water loss through breathing and can irritate skin, especially in air-conditioned environments.",
      action: "Drink water and consider moisturizer or lip balm.",
      icon: "airwave",
      tone: "warn",
    });
  } else {
    list.push({
      title: "Comfort Humidity",
      subtitle: "Humidity is in a good range for comfort.",
      detail:
        "Moderate humidity helps sweating work normally and feels easier on breathing.",
      action: "Ideal conditions for study, commute, and daily activities.",
      icon: "spa",
      tone: "good",
    });
  }

  // 3) Wind safety
  if (wind >= 35) {
    list.push({
      title: "Strong Wind",
      subtitle: "Windy — outdoor safety risk.",
      detail:
        "Strong winds can affect motorbike/bicycle balance and may carry dust/pollen which irritates eyes and nose.",
      action:
        "Wear glasses/mask if needed and avoid unsafe routes or tall-tree areas.",
      icon: "cyclone",
      tone: "bad",
    });
  } else if (wind >= 20) {
    list.push({
      title: "Breezy Weather",
      subtitle: "Moderate wind — feels cooler than temperature.",
      detail:
        "A steady breeze helps cooling, but can make you feel colder in the evening.",
      action: "Bring a thin outer layer if you stay outside long.",
      icon: "air",
      tone: "good",
    });
  } else {
    list.push({
      title: "Calm Wind",
      subtitle: "Low wind — stable conditions.",
      detail:
        "Calm wind feels comfortable. In hot weather, however, it may feel warmer because there is less airflow.",
      action:
        "If you feel warm, move to a shaded area with better ventilation.",
      icon: "air",
      tone: "good",
    });
  }

  // 4) UV (nếu có) → ưu tiên thay thế card wind nhẹ để tăng “pro”
  if (typeof uv === "number") {
    const uvTone: Advice["tone"] = uv >= 8 ? "bad" : uv >= 6 ? "warn" : "good";
    const uvLevel =
      uv >= 11
        ? "Extreme"
        : uv >= 8
          ? "Very High"
          : uv >= 6
            ? "High"
            : uv >= 3
              ? "Moderate"
              : "Low";

    const uvAdvice: Advice = {
      title: "UV Protection",
      subtitle: `UV Index ${uv} — ${uvLevel}.`,
      detail:
        uv >= 6
          ? "High UV can damage skin quickly even when it is cloudy. Protection is recommended."
          : "UV is manageable, but protection is still a good habit for long outdoor time.",
      action:
        uv >= 6
          ? "Use sunscreen (SPF 30+), sunglasses, and limit direct sun around noon."
          : "If outdoors > 30 minutes, consider sunscreen and a cap.",
      icon: "wb_sunny",
      tone: uvTone,
    };

    // replace the last item to keep 4 cards fixed
    list[list.length - 1] = uvAdvice;
  }

  return list.slice(0, 4);
}

function toneBox(tone: Advice["tone"]) {
  if (tone === "good")
    return "bg-emerald-50 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white";
  if (tone === "warn")
    return "bg-orange-50 text-orange-500 group-hover:bg-orange-500 group-hover:text-white";
  return "bg-red-50 text-red-500 group-hover:bg-red-500 group-hover:text-white";
}
