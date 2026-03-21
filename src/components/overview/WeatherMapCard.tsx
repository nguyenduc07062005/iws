import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { getCurrentByCoord } from "../../domain/weather/weather.service";
import { isFetchJsonError } from "../../utils/fetchJson";
import { unitSuffix } from "../../utils/unit";
import { useSettings } from "../layout/layout-context";
import Icon from "../ui/Icon";

type Props = {
  lat: number;
  lon: number;
  city: string;
};

type MapWeatherPreview = Awaited<ReturnType<typeof getCurrentByCoord>>;

const defaultIconPrototype = L.Icon.Default.prototype as L.Icon.Default & {
  _getIconUrl?: string;
};

delete defaultIconPrototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center);
  }, [center, map]);

  return null;
}

function MapEvents({
  onMapClick,
}: {
  onMapClick: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click: (event) => {
      onMapClick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

/**
 * Component Bản đồ Thời tiết Tương tác.
 * Cho phép người dùng xem vị trí hiện tại và nhấn vào bất kỳ điểm nào trên bản đồ để xem thời tiết tại đó.
 */
export default function WeatherMapCard({ lat, lon, city }: Props) {
  const { unit } = useSettings();
  const [clickedPos, setClickedPos] = useState<[number, number] | null>(null);
  const [clickedWeather, setClickedWeather] =
    useState<MapWeatherPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [popupError, setPopupError] = useState<string | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (markerRef.current && (clickedWeather || popupError) && !loading) {
      markerRef.current.openPopup();
    }
  }, [clickedWeather, popupError, loading]);

  useEffect(
    () => () => {
      requestRef.current?.abort();
    },
    [],
  );

  const handleMapClick = async (nextLat: number, nextLon: number) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setClickedPos([nextLat, nextLon]);
    setLoading(true);
    setPopupError(null);
    setClickedWeather(null);

    try {
      const data = await getCurrentByCoord(nextLat, nextLon, {
        signal: controller.signal,
      });
      if (requestId !== requestIdRef.current) return;
      setClickedWeather(data);
    } catch (error: unknown) {
      if (isFetchJsonError(error) && error.type === "aborted") {
        return;
      }

      if (requestId !== requestIdRef.current) return;
      setPopupError("Weather data is unavailable for this point.");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }

      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const resetToCurrent = () => {
    requestRef.current?.abort();
    setClickedPos(null);
    setClickedWeather(null);
    setPopupError(null);
    setLoading(false);
  };

  const position: [number, number] = [lat, lon];

  return (
    <div className="relative overflow-hidden rounded-[2rem] p-5 transition-all duration-500 flex flex-col gap-5 bg-white/70 dark:bg-slate-800/50 backdrop-blur-3xl border border-white/50 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-black uppercase tracking-[0.24em] text-sky-500 dark:text-sky-300">
            Interactive
          </p>
          <h3 className="mt-2 text-xl font-black tracking-tight text-slate-800 dark:text-white">
            Weather Map
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-300/80">
            {clickedPos
              ? "Viewing weather at the selected point"
              : `Location: ${city}. Tap the map to inspect any point.`}
          </p>
        </div>

        {clickedPos && (
          <button
            type="button"
            onClick={resetToCurrent}
            className="group flex shrink-0 items-center justify-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-sky-200 hover:text-sky-700 dark:border-slate-600/40 dark:bg-slate-700/80 dark:text-white sm:self-auto"
          >
            <Icon
              name="arrow_back"
              className="text-[18px] transition-transform group-hover:-translate-x-1"
            />
            Back to {city}
          </button>
        )}
      </div>

      <div className="relative h-[300px] w-full overflow-hidden rounded-[1.8rem] border border-white/40 dark:border-white/5 bg-slate-50/50 shadow-inner dark:bg-slate-900/40 backdrop-blur-sm sm:h-[380px] lg:h-[500px]">
        <div className="pointer-events-none absolute inset-x-4 top-4 z-[400] flex justify-between">
          <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-700 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-100">
            Live map
          </span>
          <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1 text-[10px] font-semibold text-slate-500 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300/80">
            Tap any point
          </span>
        </div>
        <MapContainer
          center={position}
          zoom={8}
          scrollWheelZoom
          dragging
          touchZoom
          doubleClickZoom
          boxZoom
          keyboard
          zoomControl
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={position}>
            <Popup>
              <div className="p-1">
                <p className="font-bold text-slate-800">{city}</p>
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  Current Location
                </p>
              </div>
            </Popup>
          </Marker>

          {clickedPos && (
            <Marker position={clickedPos} ref={markerRef}>
              <Popup
                autoPan
                autoPanPaddingTopLeft={[24, 110]}
                autoPanPaddingBottomRight={[24, 24]}
                className="weather-popup"
                minWidth={180}
              >
                <div className="w-[min(240px,calc(100vw-6rem))] overflow-hidden rounded-xl bg-white shadow-xl dark:bg-slate-800 sm:w-[280px] md:w-[360px]">
                  {loading ? (
                    <div className="flex flex-col items-center gap-2 py-5">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Fetching data...
                      </p>
                    </div>
                  ) : clickedWeather ? (
                    <div>
                      <div className="flex items-center justify-between bg-gradient-to-r from-sky-600 to-blue-600 px-3 py-2 text-white sm:px-4">
                        <div className="flex min-w-0 flex-col">
                          <p className="flex items-center gap-1 text-[12px] font-black leading-tight sm:text-[13px]">
                            <span className="material-symbols-rounded text-xs">
                              location_on
                            </span>
                            <span className="truncate">
                              {clickedWeather.name || "Nearby Region"}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-3 sm:gap-4 sm:p-4">
                        <div className="flex flex-col items-center">
                          <p className="mb-1 text-[7px] font-black uppercase text-slate-400 dark:text-slate-300 sm:text-[8px]">
                            Temperature
                          </p>
                          <span className="text-xl font-black leading-none tracking-tighter text-slate-800 dark:text-white sm:text-3xl">
                            {Math.round(
                              unit === "f"
                                ? clickedWeather.main.temp * 1.8 + 32
                                : clickedWeather.main.temp,
                            )}
                            {unitSuffix(unit)}
                          </span>
                        </div>

                        <div className="flex flex-col items-center border-x border-slate-100 px-2 dark:border-slate-800 sm:px-3">
                          <div className="mb-1 flex items-center gap-1 text-blue-500">
                            <span className="material-symbols-rounded text-xs">
                              humidity_percentage
                            </span>
                            <p className="text-[7px] font-black uppercase text-slate-400 dark:text-slate-300 sm:text-[8px]">
                              Humidity
                            </p>
                          </div>
                          <p className="text-sm font-black text-slate-800 dark:text-white sm:text-base">
                            {clickedWeather.main.humidity}%
                          </p>
                        </div>

                        <div className="flex flex-col items-center">
                          <div className="mb-1 flex items-center gap-1 text-blue-500">
                            <span className="material-symbols-rounded text-xs">
                              air
                            </span>
                            <p className="text-[7px] font-black uppercase text-slate-400 dark:text-slate-300 sm:text-[8px]">
                              Wind
                            </p>
                          </div>
                          <p className="text-center text-sm font-black text-slate-800 dark:text-white sm:text-base">
                            {Math.round(clickedWeather.wind.speed * 3.6)} km/h
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 text-center">
                      <span className="material-symbols-rounded mb-2 text-3xl text-red-400">
                        error
                      </span>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-red-500">
                        {popupError ?? "Data unavailable for this region"}
                      </p>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          )}

          <MapEvents onMapClick={handleMapClick} />
          <ChangeView center={clickedPos || position} />
        </MapContainer>
      </div>
    </div>
  );
}
