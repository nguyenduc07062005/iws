import type {
  CurrentWeatherVM,
  DailyForecastVM,
} from "../../domain/weather/weather.types";
import { toDisplayTemp, unitSuffix, type Unit } from "../../utils/unit";
import Icon from "../ui/Icon";
import { pickHeroTheme } from "../../utils/heroTheme";

/**
 * Props cho component CurrentWeatherHero.
 */
type Props = {
  /** Dữ liệu thời tiết hiện tại */
  current: CurrentWeatherVM;
  /** Dữ liệu dự báo ngày hôm nay (để lấy Nhiệt độ Cao/Thấp) */
  daily: DailyForecastVM;
  /** Đơn vị nhiệt độ (C hoặc F) */
  unit: Unit;
};

/**
 * Component hiển thị thông tin thời tiết chủ đạo (Hero section).
 * Thiết kế tối giản, căn giữa, sử dụng Glassmorphism và nền động theo chủ đề.
 */
export default function CurrentWeatherHero({ current, daily, unit }: Props) {
  const theme = pickHeroTheme(current);
  const headlineLabel = theme.label === "Night" ? "Tonight" : theme.label;
  const temp = toDisplayTemp(current.tempC, unit);
  const feels = toDisplayTemp(current.feelsLikeC, unit);
  const high = toDisplayTemp(daily.maxC, unit);
  const low = toDisplayTemp(daily.minC, unit);

  return (
    <section className="group relative w-full overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-6 sm:p-8 lg:p-10 transition-all duration-700 hover:shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
      <Background theme={theme} />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-4xl">
        {/* LOCATION & TIME */}
        <div className="flex flex-wrap items-center justify-center gap-3 w-full text-white/95">
          <span className="text-xl sm:text-2xl lg:text-[2.2rem] font-black tracking-wide drop-shadow-md">
            {current.cityLabel}
          </span>
          <span className="h-1 lg:h-1.5 w-1 lg:w-1.5 rounded-full bg-white/60" />
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] drop-shadow-sm mt-1 sm:mt-1.5">
            {headlineLabel}
          </span>
        </div>

        {/* MAIN WEATHER BLOCK (TEMP + ICON) */}
        <div className="mt-4 sm:mt-6 lg:mt-8 flex items-center justify-center gap-4 sm:gap-6 lg:gap-10">
          {/* NHIỆT ĐỘ */}
          <div className="flex items-start text-white drop-shadow-3xl">
            <span className="text-[6.5rem] sm:text-[8rem] lg:text-[10rem] font-light leading-none tracking-tighter">
              {temp}
            </span>
            <span className="ml-1 sm:ml-2 mt-3 lg:mt-6 text-3xl sm:text-4xl lg:text-[3.5rem] font-light text-white/90">
              {unitSuffix(unit)}
            </span>
          </div>

          {/* ICON */}
          <div className="flex shrink-0 z-20 sm:-ml-2">
            <img
              src={theme.iconSrc}
              alt={theme.label}
              className="h-32 w-32 sm:h-40 sm:w-40 lg:h-[13rem] lg:w-[13rem] object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)] animate-[float_6s_ease-in-out_infinite]"
            />
          </div>
        </div>

        {/* CONDITION DESCRIPTION */}
        <h3 className="mt-3 sm:mt-5 lg:mt-6 text-2xl sm:text-3xl lg:text-[2.6rem] font-black tracking-tight text-white capitalize drop-shadow-md leading-tight">
          {current.description}
        </h3>

        {/* FEELS LIKE & HIGHS/LOWS PILL */}
        <div className="mt-5 sm:mt-6 lg:mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm lg:text-base text-white/95 bg-white/10 backdrop-blur-xl px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-full border border-white/20 shadow-[inset_0_2px_15px_rgba(255,255,255,0.1),0_10px_30px_rgba(0,0,0,0.2)] w-fit mx-auto transition-all duration-300 hover:bg-white/15">
          <span>
            Feels like{" "}
            <strong className="font-black text-white">{feels}°</strong>
          </span>
          <span className="w-px h-4 sm:h-5 bg-white/30" />
          <div className="flex items-center gap-1 sm:gap-1.5 opacity-95">
            <Icon name="arrow_upward" className="text-[16px] sm:text-[18px]" />
            High{" "}
            <span className="font-black tracking-wide text-white">{high}°</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5 opacity-95">
            <Icon
              name="arrow_downward"
              className="text-[16px] sm:text-[18px]"
            />
            Low{" "}
            <span className="font-black tracking-wide text-white">{low}°</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Background Component */
function Background({ theme }: { theme: ReturnType<typeof pickHeroTheme> }) {
  return (
    <div className="absolute inset-0 z-0">
      {theme.bgKind === "video" ? (
        <video
          key={theme.bgSrc}
          autoPlay
          muted
          loop
          playsInline
          className="h-full w-full object-cover transition-transform duration-[3000ms] group-hover:scale-[1.04]"
        >
          <source src={theme.bgSrc} type="video/mp4" />
        </video>
      ) : (
        <img
          src={theme.bgSrc}
          alt="weather background"
          className="h-full w-full object-cover transition-transform duration-[3000ms] group-hover:scale-[1.04]"
        />
      )}

      <div
        className={`absolute inset-0 bg-gradient-to-br ${theme.gradientClass}`}
        style={{ opacity: theme.overlayOpacity + 0.15 }}
      />

      {/* Lớp phủ shadow điện ảnh góc trái dưới */}
      <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/10 to-transparent" />

      {/* Điểm sáng nhẹ ở vùng Icon */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1)_0%,transparent_50%)]" />
    </div>
  );
}
