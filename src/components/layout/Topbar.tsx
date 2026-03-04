import { useEffect, useMemo, useRef, useState } from "react";
import type { WeatherBundleVM } from "../../domain/weather/weather.types";
import { useCitySearch } from "../../hooks/useCitySearch";
import Icon from "../ui/Icon";
import type { CitySearchItem } from "../../domain/weather/city.service";
import {
  clearRecentCities,
  pushRecentCity,
  readRecentCities,
} from "../../utils/recentCities";

type Unit = "c" | "f";

export default function Topbar(props: {
  data: WeatherBundleVM | null;
  unit: Unit;
  onUnitChange: (u: Unit) => void;
  onRefresh: () => void;
  onPickCity: (lat: number, lon: number) => void;
}) {
  const { data, unit, onUnitChange, onRefresh, onPickCity } = props;

  const {
    query,
    setQuery,
    status,
    items,
    error: searchError,
    clear,
  } = useCitySearch();

  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [recent, setRecent] = useState<CitySearchItem[]>(() =>
    readRecentCities(5),
  );

  // Close dropdown on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const cityLabel = useMemo(() => data?.current.cityLabel ?? "—", [data]);
  const tempText = useMemo(() => {
    if (!data) return "—";
    const c = Math.round(data.current.tempC);
    const f = Math.round((c * 9) / 5 + 32);
    return unit === "c" ? `${c}°C` : `${f}°F`;
  }, [data, unit]);

  const onSelect = (city: CitySearchItem) => {
    onPickCity(city.lat, city.lon);

    // persist recent
    const next = pushRecentCity(city, 5);
    setRecent(next);

    setOpen(false);
    clear();
  };

  const showDropdown = open && (query.trim().length >= 2 || recent.length > 0);

  return (
    <header className="sticky top-0 z-50 bg-background-main/80 backdrop-blur-xl border-b border-white/50 px-4 md:px-8 py-4 md:py-5 flex items-center justify-between gap-6">
      <div className="flex items-center gap-6 flex-1">
        {/* search */}
        <div ref={wrapRef} className="max-w-md w-full relative">
          <label className="flex items-center w-full h-12 rounded-2xl bg-white shadow-sm border border-slate-100 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all">
            <div className="pl-4 pr-3 text-slate-400">
              <Icon name="search" className="text-[22px]" />
            </div>

            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              className="w-full bg-transparent border-none text-slate-700 placeholder-slate-400 text-sm focus:ring-0 p-0 font-medium"
              placeholder="Search city..."
              type="text"
            />

            {query && (
              <button
                type="button"
                onClick={() => {
                  clear();
                  setOpen(true); // keep dropdown open to show recent
                }}
                className="mr-3 h-8 w-8 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-600 flex items-center justify-center"
                aria-label="Clear"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            )}
          </label>

          {/* dropdown */}
          {showDropdown && (
            <div className="absolute mt-2 w-full rounded-2xl bg-white border border-slate-100 shadow-soft overflow-hidden z-30">
              {/* Recent */}
              {recent.length > 0 && query.trim().length < 2 && (
                <>
                  <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Recent</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentCities();
                        setRecent([]);
                      }}
                      className="normal-case text-xs font-bold text-slate-400 hover:text-slate-600"
                    >
                      Clear
                    </button>
                  </div>

                  <ul className="pb-2">
                    {recent.map((it) => (
                      <li key={`recent-${it.id}-${it.lat}-${it.lon}`}>
                        <button
                          type="button"
                          onClick={() => onSelect(it)}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between"
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <Icon
                              name="history"
                              className="text-slate-300 text-[18px]"
                            />
                            <div className="min-w-0">
                              <p className="text-slate-800 font-semibold truncate">
                                {it.name}
                              </p>
                              <p className="text-slate-400 text-xs truncate">
                                {it.region ? `${it.region}, ` : ""}
                                {it.country ?? ""}
                              </p>
                            </div>
                          </div>
                          <Icon
                            name="north_west"
                            className="text-slate-300 text-[18px]"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-slate-100" />
                </>
              )}

              {/* Results */}
              {query.trim().length >= 2 && (
                <>
                  <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Results</span>
                    <span className="normal-case font-semibold text-slate-500">
                      {status === "loading" ? "Searching..." : ""}
                    </span>
                  </div>

                  {searchError && (
                    <div className="px-4 pb-4 text-sm text-red-600">
                      {searchError}
                    </div>
                  )}

                  {!searchError &&
                    status !== "loading" &&
                    items.length === 0 && (
                      <div className="px-4 pb-4 text-sm text-slate-500">
                        No results
                      </div>
                    )}

                  <ul className="max-h-72 overflow-auto">
                    {items.map((it) => (
                      <li key={it.id}>
                        <button
                          type="button"
                          onClick={() => onSelect(it)}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-slate-800 font-semibold truncate">
                              {it.name}
                            </p>
                            <p className="text-slate-400 text-xs truncate">
                              {it.region ? `${it.region}, ` : ""}
                              {it.country ?? ""}
                            </p>
                          </div>

                          <div className="text-xs font-bold text-slate-400 ml-4 shrink-0">
                            {it.lat.toFixed(2)}, {it.lon.toFixed(2)}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="px-4 py-3 border-t border-slate-100 text-xs text-slate-400">
                    Tip: type at least 2 characters
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* right controls */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex h-12 items-center gap-2 rounded-2xl bg-white shadow-sm border border-slate-100 px-5">
          <Icon name="location_on" className="text-red-500 text-[20px]" />
          <span className="text-slate-700 text-sm font-bold">{cityLabel}</span>
          <span className="w-1 h-1 rounded-full bg-slate-300 mx-1" />
          <span className="text-slate-900 text-sm font-bold">{tempText}</span>
        </div>

        <div className="flex items-center bg-white rounded-2xl shadow-sm border border-slate-100 p-1 h-12">
          <button
            type="button"
            onClick={() => onUnitChange("c")}
            className={
              unit === "c"
                ? "px-4 h-full rounded-xl bg-slate-100 text-slate-900 text-xs font-bold shadow-sm transition-all"
                : "px-4 h-full rounded-xl text-slate-400 text-xs font-bold hover:text-slate-600 hover:bg-slate-50 transition-colors"
            }
          >
            °C
          </button>
          <button
            type="button"
            onClick={() => onUnitChange("f")}
            className={
              unit === "f"
                ? "px-4 h-full rounded-xl bg-slate-100 text-slate-900 text-xs font-bold shadow-sm transition-all"
                : "px-4 h-full rounded-xl text-slate-400 text-xs font-bold hover:text-slate-600 hover:bg-slate-50 transition-colors"
            }
          >
            °F
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100 text-slate-400 hover:text-blue-600 hover:shadow-md hover:border-blue-100 transition-all"
          aria-label="Refresh"
        >
          <Icon name="refresh" className="text-[22px]" />
        </button>
      </div>
    </header>
  );
}
