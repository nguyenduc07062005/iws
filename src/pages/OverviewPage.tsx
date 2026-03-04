import { useEffect, useState } from "react";
import { useWeather } from "../hooks/useWeather";
import { readStorage, writeStorage } from "../utils/storage";

import Topbar from "../components/layout/Topbar";

import CurrentWeatherHero from "../components/overview/CurrentWeatherHero";
import MetricsGrid from "../components/overview/MetricsGrid";
import HourlyForecastCard from "../components/overview/HourlyForecastCard";
import SevenDayForecastCard from "../components/overview/SevenDayForecastCard";
import AirQualityCard from "../components/overview/AirQualityCard";
import SunMoonCard from "../components/overview/SunMoonCard";
import LifestyleAdviceSection from "../components/overview/LifestyleAdviceSection";

type Coords = { lat: number; lon: number };
type Unit = "c" | "f";

export default function OverviewPage() {
  const { status, data, error, loadByCoord } = useWeather();

  // 1) persist last picked coords (default HCM)
  const [coords, setCoords] = useState<Coords>(() =>
    readStorage<Coords>("coords", { lat: 10.8231, lon: 106.6297 }),
  );  

  // 2) persist unit
  const [unit, setUnit] = useState<Unit>(() => readStorage<Unit>("unit", "c")); 

  // 3) load helper (also persist coords)
  const loadFor = async (lat: number, lon: number) => {
    const next = { lat, lon };
    setCoords(next);
    writeStorage("coords", next); // keep last city after reload
    await loadByCoord(lat, lon);
  };    

  // 4) initial load once
  useEffect(() => {
    loadFor(coords.lat, coords.lon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 5) persist unit
  useEffect(() => {
    writeStorage("unit", unit);
  }, [unit]);

  return (
    <>
      <Topbar
        data={data}
        unit={unit}
        onUnitChange={setUnit}
        onRefresh={() => loadFor(coords.lat, coords.lon)}
        onPickCity={(lat, lon) => loadFor(lat, lon)}
      />

      <div className="p-4 md:p-8 max-w-[1200px] w-full mx-auto">
        {/* Loading / Error */}
        {status === "loading" && (
          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 text-slate-600">
            Loading weather...
          </div>
        )}

        {status === "error" && (
          <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {!data ? null : (
          <div className="flex flex-col gap-8">
            {/* 1) OVERVIEW (Hero) */}
            <section id="section-overview" className="scroll-mt-28">
              <CurrentWeatherHero current={data.current} unit={unit} />
            </section>

            {/* 2) Metrics */}
            <section className="scroll-mt-28">
              <MetricsGrid current={data.current} unit={unit} />
            </section>

            {/* 3) Hourly */}
            <section id="section-hourly" className="scroll-mt-28">
              <HourlyForecastCard hourly={data.hourly} unit={unit} />
            </section>

            {/* 4) Daily */}
            <section id="section-daily" className="scroll-mt-28">
              <SevenDayForecastCard daily={data.daily} unit={unit} />
            </section>

            {/* 5) Air Quality */}
            <section id="section-air" className="scroll-mt-28">
              <AirQualityCard current={data.current} />
            </section>

            {/* 6) Sun & Moon */}
            <section id="section-sunmoon" className="scroll-mt-28">
              <SunMoonCard current={data.current} />
            </section>

            {/* 7) Advice */}
            <section id="section-advice" className="scroll-mt-28">
              <LifestyleAdviceSection current={data.current} />
            </section>
          </div>
        )}
      </div>
    </>
  );
}
