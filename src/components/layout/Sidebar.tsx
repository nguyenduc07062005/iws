import { useMemo } from "react";
import { useScrollSpy } from "../../hooks/useScrollSpy";
import { unitSuffix } from "../../utils/unit";
import Icon from "../ui/Icon";
import { useSettings, useSidebar, useTheme } from "./layout-context";

type NavItem = {
  icon: string;
  label: string;
  targetId: string;
};

export default function Sidebar() {
  const { isOpen, close } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const { unit, setUnit } = useSettings();

  const items: NavItem[] = useMemo(
    () => [
      { icon: "dashboard", label: "Overview", targetId: "section-overview" },
      { icon: "schedule", label: "Hourly", targetId: "section-hourly" },
      { icon: "calendar_month", label: "Daily", targetId: "section-daily" },
      { icon: "map", label: "Map & Environment", targetId: "section-map" },
      { icon: "shield", label: "Lifestyle Advice", targetId: "section-advice" },
    ],
    [],
  );

  const activeId = useScrollSpy(
    items.map((item) => item.targetId),
    140,
  );

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;

    element.scrollIntoView({ behavior: "smooth", block: "start" });
    close();
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-[1050] flex h-full w-[min(18rem,calc(100vw-1rem))] flex-shrink-0 flex-col overflow-hidden border-r border-white/75 bg-white/80 p-4 shadow-[0_28px_60px_-32px_rgba(15,23,42,0.26)] backdrop-blur-xl transition-transform duration-300 ease-in-out dark:border-slate-700/25 dark:bg-slate-900/82 sm:w-72 sm:p-6 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-br from-sky-100/75 via-white/0 to-amber-100/40 dark:from-sky-500/8 dark:to-indigo-500/8" />

      <div className="relative flex flex-1 flex-col gap-6 overflow-y-auto pb-4">
        <div className="rounded-[1.75rem] border border-white/75 bg-white/76 p-4 shadow-[0_18px_35px_-28px_rgba(37,99,235,0.2)] backdrop-blur-xl dark:border-slate-700/30 dark:bg-slate-800/86">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
              <Icon name="cloud" className="text-[26px]" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-black tracking-tight text-slate-900 dark:text-slate-50">
                Weatherly
              </h1>
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {items.map((item) => {
            const isActive = activeId === item.targetId;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => scrollTo(item.targetId)}
                className={
                  isActive
                    ? "flex items-center gap-4 rounded-[1.4rem] bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 px-4 py-3 text-white shadow-[0_22px_36px_-26px_rgba(37,99,235,0.6)] transition-all hover:-translate-y-0.5 sm:px-5 sm:py-4"
                    : "flex items-center gap-4 rounded-[1.4rem] border border-transparent bg-white/48 px-4 py-3 text-slate-500 transition-all hover:border-white/75 hover:bg-white/82 hover:text-blue-600 dark:bg-slate-800/40 dark:text-slate-100 dark:hover:border-slate-600/40 dark:hover:bg-slate-700/80 sm:px-5 sm:py-4"
                }
              >
                <Icon name={item.icon} className="text-[24px]" />
                <p className="text-sm font-semibold leading-normal">
                  {item.label}
                </p>
              </button>
            );
          })}
        </nav>

        <div className="mt-2 rounded-[1.75rem] border border-white/70 bg-white/64 p-3 backdrop-blur-xl dark:border-slate-700/30 dark:bg-slate-800/80 lg:hidden">
          <p className="mb-3 px-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
            Preferences
          </p>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50/90 px-4 py-3 dark:bg-slate-700/65 sm:px-5">
              <div className="flex items-center gap-3 text-slate-500 dark:text-slate-100">
                <Icon name="thermostat" className="text-[20px]" />
                <span className="text-sm font-semibold">Unit</span>
              </div>
              <div className="flex rounded-xl border border-white/75 bg-white/90 p-1 shadow-sm dark:border-slate-600/40 dark:bg-slate-800/90">
                <button
                  type="button"
                  onClick={() => setUnit("c")}
                  className={`rounded-lg px-3 py-1 text-[10px] font-bold transition-all ${
                    unit === "c"
                      ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-700 dark:text-slate-200 dark:hover:text-white"
                  }`}
                >
                  {unitSuffix("c")}
                </button>
                <button
                  type="button"
                  onClick={() => setUnit("f")}
                  className={`rounded-lg px-3 py-1 text-[10px] font-bold transition-all ${
                    unit === "f"
                      ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-700 dark:text-slate-200 dark:hover:text-white"
                  }`}
                >
                  {unitSuffix("f")}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-left text-slate-500 transition-all hover:bg-white/80 hover:text-blue-600 dark:text-slate-100 dark:hover:bg-slate-700/70 sm:px-5"
            >
              <div className="flex items-center gap-3">
                <Icon
                  name={theme === "dark" ? "light_mode" : "dark_mode"}
                  className="text-[22px]"
                />
                <span className="text-sm font-semibold">
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </span>
              </div>
              <div
                className={`relative h-5 w-10 rounded-full transition-colors ${
                  theme === "dark" ? "bg-blue-500" : "bg-slate-200"
                }`}
              >
                <div
                  className={`absolute top-1 h-3 w-3 rounded-full bg-white transition-all ${
                    theme === "dark" ? "left-6" : "left-1"
                  }`}
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-slate-500 transition-all hover:bg-sky-50 hover:text-blue-600 dark:text-slate-100 dark:hover:bg-slate-700/70 sm:px-5"
            >
              <Icon
                name="refresh"
                className="text-[22px] transition-transform duration-500 group-hover:rotate-180"
              />
              <span className="text-sm font-semibold">Refresh App</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
