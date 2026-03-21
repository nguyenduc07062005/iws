import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Topbar from "../components/layout/Topbar";
import { useSettings } from "../components/layout/layout-context";
import AirQualityCard from "../components/overview/AirQualityCard";
import CurrentWeatherHero from "../components/overview/CurrentWeatherHero";
import HourlyForecastCard from "../components/overview/HourlyForecastCard";
import LifestyleAdviceSection from "../components/overview/LifestyleAdviceSection";
import MetricsGrid from "../components/overview/MetricsGrid";
import OverviewSkeleton, {
  PanelSkeleton,
} from "../components/overview/OverviewSkeleton";
import SevenDayForecastCard from "../components/overview/DayliForecastCard";
import SunMoonCard from "../components/overview/SunMoonCard";
import { useWeather } from "../hooks/useWeather";
import { readStorage, writeStorage } from "../utils/storage";

type Coords = { lat: number; lon: number };
type LoadOptions = { force?: boolean };

const WeatherMapCard = lazy(
  () => import("../components/overview/WeatherMapCard"),
);
const DEFAULT_COORDS: Coords = { lat: 10.8231, lon: 106.6297 };

export default function OverviewPage() {
  const {
    status,
    data,
    error,
    source,
    lastUpdated,
    isRefreshing,
    loadByCoord,
    retryLast,
  } = useWeather();
  const { unit } = useSettings();
  const [coords, setCoords] = useState<Coords>(() =>
    readStorage<Coords>("coords", DEFAULT_COORDS),
  );
  const initialCoordsRef = useRef(coords);

  const loadFor = useCallback(
    async (lat: number, lon: number, options?: LoadOptions) => {
      const next = { lat, lon };
      setCoords(next);
      writeStorage("coords", next);
      await loadByCoord(lat, lon, options);
    },
    [loadByCoord],
  );

  useEffect(() => {
    const { lat, lon } = initialCoordsRef.current;
    void loadByCoord(lat, lon);
  }, [loadByCoord]);

  const isInitialLoading = status === "loading" && !data;
  const hasBlockingError = status === "error" && !data;
  const statusLabel = buildStatusLabel({
    error,
    source,
    lastUpdated,
    isRefreshing,
    onRetry: retryLast,
  });

  return (
    <>
      <Topbar
        data={data}
        onRefresh={() => loadFor(coords.lat, coords.lon, { force: true })}
        onPickCity={loadFor}
        onGeolocate={loadFor}
      />

      <div className="mx-auto flex w-full max-w-[1380px] flex-col px-4 pb-6 pt-3 sm:px-5 md:px-8 md:pb-10 md:pt-4">
        {isInitialLoading && <OverviewSkeleton />}

        {hasBlockingError && (
          <StatusPanel
            tone="error"
            title="Weather data could not be loaded"
            message={error ?? "Please try again."}
            actionLabel="Retry"
            onAction={retryLast}
          />
        )}

        {!isInitialLoading && !hasBlockingError && statusLabel && (
          <StatusBanner
            tone={statusLabel.tone}
            label={statusLabel.label}
            message={statusLabel.message}
            actionLabel={statusLabel.actionLabel}
            onAction={statusLabel.onAction}
          />
        )}

        {!data || isInitialLoading || hasBlockingError ? null : (
          <div className="flex flex-col gap-6 md:gap-8">
            <section id="section-overview" className="scroll-mt-28 animate-fade-up">
              <CurrentWeatherHero
                current={data.current}
                daily={data.daily[0]}
                unit={unit}
              />
            </section>

            <section className="scroll-mt-28 animate-fade-up-delay-1">
              <MetricsGrid current={data.current} unit={unit} />
            </section>

            <section id="section-hourly" className="scroll-mt-28 animate-fade-up-delay-1">
              <HourlyForecastCard hourly={data.hourly} unit={unit} />
            </section>

            <section id="section-daily" className="scroll-mt-28 animate-fade-up-delay-2">
              <SevenDayForecastCard daily={data.daily} unit={unit} />
            </section>

            <div
              id="section-map"
              className="grid grid-cols-1 items-start gap-6 scroll-mt-28 animate-fade-up-delay-2 xl:grid-cols-3 xl:gap-8"
            >
              <div className="xl:col-span-2">
                <Suspense
                  fallback={
                    <PanelSkeleton
                      title="Map"
                      heightClass="h-[300px] sm:h-[380px] lg:h-[500px]"
                    />
                  }
                >
                  <WeatherMapCard
                    lat={coords.lat}
                    lon={coords.lon}
                    city={data.current.cityLabel}
                  />
                </Suspense>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-1 xl:gap-8">
                <AirQualityCard current={data.current} />
                <SunMoonCard current={data.current} />
              </div>
            </div>

            <section id="section-advice" className="scroll-mt-28 animate-fade-up-delay-3">
              <LifestyleAdviceSection current={data.current} />
            </section>
          </div>
        )}
      </div>
    </>
  );
}

function StatusBanner({
  tone,
  label,
  message,
  actionLabel,
  onAction,
}: {
  tone: "info" | "warning";
  label: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
}) {
  const toneClass =
    tone === "warning"
      ? "border-amber-200/60 bg-amber-50/80 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100"
      : "border-blue-200/60 bg-blue-50/80 text-blue-900 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-100";

  return (
    <div
      className={`mb-6 flex flex-col gap-3 rounded-2xl border px-4 py-4 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between ${toneClass}`}
    >
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">{label}</p>
        <p className="mt-1 text-sm font-semibold">{message}</p>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={() => void onAction()}
          className="shrink-0 rounded-xl bg-white/90 dark:bg-white/10 px-4 py-2 text-sm font-black text-slate-800 dark:text-white shadow-sm transition hover:bg-white dark:hover:bg-white/20 border border-white/20"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function StatusPanel({
  tone,
  title,
  message,
  actionLabel,
  onAction,
}: {
  tone: "error";
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void | Promise<void>;
}) {
  return (
    <div className="rounded-[2rem] border border-red-200/50 bg-red-50/80 dark:border-red-900/30 dark:bg-red-900/10 px-6 py-8 text-red-900 dark:text-red-100 shadow-sm backdrop-blur-md">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-600 dark:text-red-400">{tone}</p>
      <h2 className="mt-3 text-2xl font-black tracking-tight">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm font-medium opacity-80">{message}</p>
      <button
        type="button"
        onClick={() => void onAction()}
        className="mt-6 rounded-2xl bg-red-600 px-6 py-3 text-sm font-black text-white transition hover:bg-red-700 shadow-lg shadow-red-500/20"
      >
        {actionLabel}
      </button>
    </div>
  );
}

function buildStatusLabel({
  error,
  source,
  lastUpdated,
  isRefreshing,
  onRetry,
}: {
  error: string | null;
  source: "live" | "cache" | null;
  lastUpdated: number | null;
  isRefreshing: boolean;
  onRetry: () => void | Promise<void>;
}) {
  const updatedText = lastUpdated ? formatUpdatedLabel(lastUpdated) : null;

  if (error) {
    return {
      tone: "warning" as const,
      label: source === "cache" ? "Saved Data" : "Warning",
      message: updatedText ? `${error} Last updated ${updatedText}.` : error,
      actionLabel: "Retry live data",
      onAction: onRetry,
    };
  }

  if (isRefreshing) {
    return {
      tone: "info" as const,
      label: "Refreshing",
      message: updatedText
        ? `Updating the latest weather. Current cards still show data from ${updatedText}.`
        : "Updating the latest weather.",
      actionLabel: undefined,
      onAction: undefined,
    };
  }

  if (source === "cache" && updatedText) {
    return null;
  }

  return null;
}

function formatUpdatedLabel(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(timestamp);
}
