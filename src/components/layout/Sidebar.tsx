import { useMemo } from "react";
import Icon from "../ui/Icon";
import { useScrollSpy } from "../../hooks/useScrollSpy";

type NavItem = {
  icon: string;
  label: string;
  targetId: string;
};

export default function Sidebar() {
  const items: NavItem[] = useMemo(
    () => [
      { icon: "dashboard", label: "Overview", targetId: "section-overview" },
      { icon: "schedule", label: "Hourly", targetId: "section-hourly" },
      { icon: "calendar_month", label: "Daily", targetId: "section-daily" },
      { icon: "air", label: "Air Quality", targetId: "section-air" },
      { icon: "wb_twilight", label: "Sun & Moon", targetId: "section-sunmoon" },
      { icon: "shield", label: "Lifestyle Advice", targetId: "section-advice" },
    ],
    [],
  );

  const activeId = useScrollSpy(
    items.map((x) => x.targetId),
    140, // offset topbar
  );

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };  // cuộn trang khi trỏ vào 

  return (
    <aside className="hidden md:flex flex-col w-72 h-full bg-surface-white border-r border-slate-100 p-6 flex-shrink-0 z-20 shadow-soft">
      {/* Brand */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col px-2 mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <Icon name="cloud" className="text-2xl" />
            </div>
            <h1 className="text-slate-800 text-xl font-bold leading-normal tracking-tight">
              WeatherX-Iws
            </h1>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-2">
          {items.map((it) => {
            const isActive = activeId === it.targetId;

            return (
              <button
                key={it.label}
                type="button"
                onClick={() => scrollTo(it.targetId)}
                className={
                  isActive
                    ? "flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 transform hover:-translate-y-0.5"
                    : "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition-all"
                }
              >
                <Icon name={it.icon} className="text-[24px]" />
                <p className="text-sm font-semibold leading-normal">
                  {it.label}
                </p>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
