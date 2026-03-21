import type { CurrentWeatherVM } from "../domain/weather/weather.types";

import sunIcon from "../assets/icon-sun.webp";
import nightIcon from "../assets/icon-night.png";
import rainIcon from "../assets/icon-rain.png";
import clearVideo from "../assets/weather-clear.mp4";
import rainVideo from "../assets/weather-rain.mp4";
import nightImage from "../assets/weather-night.png";

export type HeroTheme = {
  label: string;
  gradientClass: string;
  iconSrc: string;
  bgKind: "video" | "image";
  bgSrc: string;
  overlayOpacity: number;
};

/**
 * Lựa chọn chủ đề hiển thị (Theme) dựa trên điều kiện thời tiết thực tế.
 * Trả về thông tin gồm Gradient, Icon, Video/Ảnh nền và độ mờ lớp phủ.
 */
export function pickHeroTheme(current: CurrentWeatherVM): HeroTheme {
  const nowUnix = Math.floor(Date.now() / 1000);
  const { sunriseUnix, sunsetUnix, description } = current;

  // Kiểm tra điều kiện ban đêm
  const isNight =
    sunriseUnix && sunsetUnix
    ? nowUnix < sunriseUnix || nowUnix > sunsetUnix
    : false;

  const desc = description.toLowerCase();

  // 1. LUÔN ƯU TIÊN MƯA (Bất kể ngày hay đêm)
  const isRain =
    desc.includes("rain") ||
    desc.includes("drizzle") ||
    desc.includes("thunder") ||
    desc.includes("showers");

  if (isRain) {
    return {
      label: "Rainy",
      gradientClass: "from-slate-900/65 via-slate-800/60 to-blue-900/60",
      iconSrc: rainIcon,
      bgKind: "video",
      bgSrc: rainVideo,
      overlayOpacity: 0.55,
    };
  }

  // 2. ƯU TIÊN BAN ĐÊM (Nếu không mưa)
  if (isNight) {
    return {
      label: "Night",
      gradientClass: "from-indigo-950/85 via-purple-950/80 to-slate-900/85",
      iconSrc: nightIcon,
      bgKind: "image",
      bgSrc: nightImage,
      overlayOpacity: 0.45,
    };
  }

  // 3. ĐIỀU KIỆN NHIỀU MÂY (Cloudy)
  const isCloudy = desc.includes("cloud") || desc.includes("overcast");

  if (isCloudy) {
    const isOvercast = desc.includes("overcast");
    return {
      label: "Cloudy",
      gradientClass: isOvercast
        ? "from-slate-700/60 via-slate-600/60 to-slate-500/60"
        : "from-sky-400/35 via-slate-400/35 to-slate-500/35",
      iconSrc: sunIcon,
      bgKind: "video",
      bgSrc: clearVideo,
      overlayOpacity: isOvercast ? 0.4 : 0.25,
    };
  }

  // 4. MẶC ĐỊNH: TRỜI QUANG (Clear)
  return {
    label: "Clear Day",
    gradientClass: "from-blue-400/30 via-sky-500/30 to-indigo-500/30",
    iconSrc: sunIcon,
    bgKind: "video",
    bgSrc: clearVideo,
    overlayOpacity: 0.15,
  };
}
