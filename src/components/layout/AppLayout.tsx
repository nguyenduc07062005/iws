import { useEffect, useState } from "react";
import { useDarkMode } from "../../hooks/useDarkMode";
import { type Unit } from "../../utils/unit";
import { readStorage, writeStorage } from "../../utils/storage";
import {
  SettingsContext,
  SidebarContext,
  ThemeContext,
} from "./layout-context";
import Sidebar from "./Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(() =>
    window.matchMedia("(min-width: 1024px)").matches,
  );
  const { theme, toggle: toggleTheme } = useDarkMode();
  const [unit, setUnit] = useState<Unit>(() => readStorage<Unit>("unit", "c"));

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  useEffect(() => {
    writeStorage("unit", unit);
  }, [unit]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const syncSidebar = (event: MediaQueryListEvent) => {
      setIsOpen(event.matches);
    };

    desktopQuery.addEventListener("change", syncSidebar);
    return () => desktopQuery.removeEventListener("change", syncSidebar);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <SettingsContext.Provider value={{ unit, setUnit }}>
        <SidebarContext.Provider value={{ isOpen, toggle, close }}>
          <div className="relative flex h-screen overflow-hidden bg-background-main font-display text-slate-800 dark:text-slate-100">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute left-[-10rem] top-[-11rem] h-[24rem] w-[24rem] rounded-full bg-sky-300/28 blur-3xl dark:bg-sky-500/8" />
              <div className="absolute right-[-9rem] top-16 h-[20rem] w-[20rem] rounded-full bg-amber-200/22 blur-3xl dark:bg-blue-400/8" />
              <div className="absolute bottom-[-8rem] left-1/3 h-[18rem] w-[18rem] rounded-full bg-indigo-200/18 blur-3xl dark:bg-indigo-500/8" />
            </div>

            <Sidebar />

            {isOpen && (
              <div
                className="fixed inset-0 z-[1040] bg-slate-950/30 backdrop-blur-sm lg:hidden"
                onClick={close}
              />
            )}

            <main
              id="app-scroll"
              className={`relative flex h-full flex-1 flex-col overflow-y-auto bg-transparent transition-[padding] duration-300 ease-in-out ${
                isOpen ? "lg:pl-72" : "pl-0"
              }`}
            >
              {children}
            </main>
          </div>
        </SidebarContext.Provider>
      </SettingsContext.Provider>
    </ThemeContext.Provider>
  );
}
