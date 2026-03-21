import { useEffect, useRef, useState } from "react";
import type { CitySearchItem } from "../../domain/weather/city.service";
import type { WeatherBundleVM } from "../../domain/weather/weather.types";
import { useCitySearch } from "../../hooks/useCitySearch";
import {
  clearRecentCities,
  pushRecentCity,
  readRecentCities,
} from "../../utils/recentCities";
import { toDisplayTemp, unitSuffix } from "../../utils/unit";
import Icon from "../ui/Icon";
import { useSettings, useSidebar, useTheme } from "./layout-context";

type TopbarProps = {
  data: WeatherBundleVM | null;
  onRefresh: () => void;
  onPickCity: (lat: number, lon: number) => void;
  onGeolocate: (lat: number, lon: number) => void;
};

export default function Topbar({
  data,
  onRefresh,
  onPickCity,
  onGeolocate,
}: TopbarProps) {
  const [locating, setLocating] = useState(false);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<CitySearchItem[]>(() =>
    readRecentCities(5),
  );
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { theme, toggleTheme } = useTheme();
  const { unit, setUnit } = useSettings();
  const { toggle } = useSidebar();
  const { query, setQuery, status, items, error: searchError, clear } =
    useCitySearch();

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const container = wrapRef.current;
      if (!container) return;
      if (!container.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onGeolocate(position.coords.latitude, position.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8_000 },
    );
  };

  const cityLabel = data?.current.cityLabel ?? "-";
  const tempText = data
    ? `${toDisplayTemp(data.current.tempC, unit)}${unitSuffix(unit)}`
    : "-";

  const onSelect = (city: CitySearchItem) => {
    onPickCity(city.lat, city.lon);
    const next = pushRecentCity(city, 5);
    setRecent(next);
    setOpen(false);
    clear();
  };

  const showDropdown = open && (query.trim().length >= 2 || recent.length > 0);

  return (
    <header className="sticky top-0 z-[1000] border-b border-white/65 bg-white/62 px-4 py-3 shadow-[0_14px_36px_-30px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-slate-700/25 dark:bg-slate-950/40 sm:px-5 md:px-8 md:py-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-4">
          <button
            type="button"
            onClick={toggle}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl border border-white/70 bg-white/92 text-slate-500 shadow-[0_12px_28px_-20px_rgba(15,23,42,0.22)] transition-all hover:-translate-y-0.5 hover:text-blue-600 dark:border-slate-700/30 dark:bg-slate-800/85 dark:text-slate-200"
            aria-label="Toggle sidebar"
          >
            <Icon name="menu" className="text-[22px]" />
          </button>

          <div
            ref={wrapRef}
            className="relative min-w-0 max-w-full flex-1 md:max-w-xl"
          >
            <label className="flex h-11 w-full items-center rounded-[1.4rem] border border-white/80 bg-white/92 shadow-[0_16px_30px_-24px_rgba(15,23,42,0.22)] transition-all focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-sky-100/70 dark:border-slate-700/30 dark:bg-slate-800/88 dark:focus-within:ring-blue-950/35">
              <div className="pl-3 pr-2 text-sky-500 md:pl-4">
                <Icon name="search" className="text-[20px]" />
              </div>

              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                className="w-full truncate bg-transparent p-0 text-sm font-semibold text-slate-700 placeholder-slate-400 focus:ring-0 dark:text-slate-100 dark:placeholder:text-slate-400"
                placeholder="Search city..."
                type="text"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => {
                    clear();
                    setOpen(true);
                  }}
                  className="mr-2 flex h-7 w-7 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                  aria-label="Clear search"
                >
                  <Icon name="close" className="text-[16px]" />
                </button>
              )}
            </label>

            {showDropdown && (
              <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-[1.4rem] border border-white/80 bg-white/96 shadow-[0_24px_45px_-24px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-slate-700/35 dark:bg-slate-800/96">
                {recent.length > 0 && query.trim().length < 2 && (
                  <>
                    <div className="flex items-center justify-between px-4 py-3 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                      <span>Recent</span>
                      <button
                        type="button"
                        onClick={() => {
                          clearRecentCities();
                          setRecent([]);
                        }}
                        className="font-bold normal-case text-slate-500 transition hover:text-slate-700"
                      >
                        Clear
                      </button>
                    </div>

                    <ul className="pb-2">
                      {recent.map((item) => (
                        <li key={`recent-${item.id}-${item.lat}-${item.lon}`}>
                          <button
                            type="button"
                            onClick={() => onSelect(item)}
                            className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-sky-50/80 dark:hover:bg-slate-800"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-950/60">
                                <Icon name="history" className="text-[18px]" />
                              </span>
                              <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                {item.name}
                              </span>
                            </div>
                            <Icon
                              name="north_west"
                              className="text-[18px] text-slate-300"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {query.trim().length >= 2 && (
                  <div className="max-h-72 overflow-auto">
                    {status === "loading" && (
                      <div className="px-4 py-3 text-xs italic text-slate-400">
                        Searching...
                      </div>
                    )}
                    {searchError && (
                      <div className="px-4 py-3 text-xs text-red-500">
                        {searchError}
                      </div>
                    )}
                    {!searchError && status !== "loading" && items.length === 0 && (
                      <div className="px-4 py-3 text-xs text-slate-400">
                        No results
                      </div>
                    )}
                    <ul>
                      {items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onSelect(item)}
                            className="flex w-full flex-col px-4 py-3 text-left transition hover:bg-sky-50/80 dark:hover:bg-slate-800"
                          >
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                              {item.name}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {item.region}, {item.country}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex h-11 min-w-0 max-w-[18rem] items-center gap-2 rounded-[1.35rem] border border-white/80 bg-white/92 px-4 text-xs font-bold text-slate-800 shadow-[0_16px_32px_-26px_rgba(15,23,42,0.24)] dark:border-slate-700/30 dark:bg-slate-800/88">
            <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/50">
              <Icon name="location_on" className="text-[18px]" />
            </span>
            <span className="truncate text-slate-700 dark:text-slate-100">
              {cityLabel}
            </span>
            <span className="mx-1 h-1 w-1 rounded-full bg-slate-300" />
            <span className="text-sm font-black text-sky-700 dark:text-sky-200">
              {tempText}
            </span>
          </div>

          <div className="flex h-11 shrink-0 items-center rounded-[1.35rem] border border-white/80 bg-white/92 p-1 shadow-[0_16px_32px_-26px_rgba(15,23,42,0.24)] dark:border-slate-700/30 dark:bg-slate-800/88">
            <button
              type="button"
              onClick={() => setUnit("c")}
              className={`h-full rounded-xl px-4 text-xs font-bold transition-all ${
                unit === "c"
                  ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-200 dark:hover:bg-slate-700/70"
              }`}
            >
              {unitSuffix("c")}
            </button>
            <button
              type="button"
              onClick={() => setUnit("f")}
              className={`h-full rounded-xl px-4 text-xs font-bold transition-all ${
                unit === "f"
                  ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-200 dark:hover:bg-slate-700/70"
              }`}
            >
              {unitSuffix("f")}
            </button>
          </div>

          <ActionButton
            onClick={toggleTheme}
            label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            <Icon
              name={theme === "dark" ? "light_mode" : "dark_mode"}
              className="text-[20px]"
            />
          </ActionButton>

          <ActionButton
            onClick={handleGeolocate}
            disabled={locating}
            label="Use current location"
            active={locating}
          >
            <Icon
              name={locating ? "sync" : "my_location"}
              className={`text-[20px] ${locating ? "animate-spin" : ""}`}
            />
          </ActionButton>

          <ActionButton onClick={onRefresh} label="Refresh weather">
            <Icon name="refresh" className="text-[20px]" />
          </ActionButton>
        </div>
      </div>
    </header>
  );
}

function ActionButton({
  children,
  onClick,
  label,
  disabled,
  active = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-11 w-11 items-center justify-center rounded-[1.35rem] border shadow-[0_16px_32px_-26px_rgba(15,23,42,0.22)] transition-all dark:border-slate-700/30 dark:bg-slate-800/88 ${
        active
          ? "cursor-wait border-sky-200 bg-sky-50 text-sky-500"
          : "border-white/80 bg-white/92 text-slate-400 hover:-translate-y-0.5 hover:text-blue-600 dark:text-slate-200"
      }`}
    >
      {children}
    </button>
  );
}
