import type { CurrentWeatherVM } from "../../domain/weather/weather.types";

import sunIcon from "../../assets/icon-sun.webp";
import nightIcon from "../../assets/icon-night.jpg";
import rainIcon from "../../assets/icon-rain.png";
import clearVideo from "../../assets/weather-clear.mp4";
import rainVideo from "../../assets/weather-rain.mp4";
import nightGif from "../../assets/weather-night.gif";

export type HeroTheme = {
  label: string;
  gradientClass: string;
  iconSrc: string;
  bgKind: "video" | "gif";
  bgSrc: string;
  overlayOpacity: number;
};

export function pickHeroTheme(current: CurrentWeatherVM): HeroTheme {
  const nowUnix = Math.floor(Date.now() / 1000);
  const { sunriseUnix, sunsetUnix, description } = current;
  
  const isNight = sunriseUnix && sunsetUnix 
    ? nowUnix < sunriseUnix || nowUnix > sunsetUnix
    : false;

  const desc = description.toLowerCase();
  const isRain = 
    desc.includes("rain") || 
    desc.includes("drizzle") || 
    desc.includes("thunder") || 
    desc.includes("storm");


  const isCloudy = desc.includes("cloud");

  // Priority: Rain/Atmos > Night > Cloudy > Clear
  
  if (isRain) {
    return {
      label: "Rainy",
      gradientClass: "from-slate-900/60 via-slate-800/60 to-blue-900/60",
      iconSrc: rainIcon,
      bgKind: "video",
      bgSrc: rainVideo,
      overlayOpacity: 0.5
    };
  }

  if (isNight) {
    return {
      label: "Night",
      gradientClass: "from-indigo-950/80 via-purple-950/80 to-slate-900/80",
      iconSrc: nightIcon,
      bgKind: "gif",
      bgSrc: nightGif,
      overlayOpacity: 0.6
    };
  }

  if (isCloudy) {
    // Special case: Overcast -> Use Rain Video for "gloomy" feel, but keep Cloudy label
    if (desc.includes("overcast")) {
      return {
        label: "Cloudy",
        gradientClass: "from-slate-800/50 via-slate-700/50 to-slate-600/50", // Darker gray for overcast
        iconSrc: rainIcon, // Use rain icon for gloomy overcast
        bgKind: "video",
        bgSrc: rainVideo,
        overlayOpacity: 0.4
      };
    }

    return {
      label: "Cloudy",
      gradientClass: "from-slate-500/40 via-slate-600/40 to-slate-700/40",
      iconSrc: sunIcon,
      bgKind: "video",
      bgSrc: clearVideo,
      overlayOpacity: 0.3
    };
  }

  // Default / Clear Day
  return {
    label: "Clear Day",
    gradientClass: "from-blue-400/30 via-blue-500/30 to-indigo-500/30",
    iconSrc: sunIcon,
    bgKind: "video",
    bgSrc: clearVideo,
    overlayOpacity: 0.1
  };
}
