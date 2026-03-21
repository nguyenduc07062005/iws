import { createContext, useContext } from "react";
import type { Theme } from "../../hooks/useDarkMode";
import type { Unit } from "../../utils/unit";

type SidebarContextValue = {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
};

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

type SettingsContextValue = {
  unit: Unit;
  setUnit: (unit: Unit) => void;
};

export const SidebarContext = createContext<SidebarContextValue | undefined>(
  undefined,
);
export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);
export const SettingsContext = createContext<SettingsContextValue | undefined>(
  undefined,
);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within AppLayout");
  }
  return context;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within AppLayout");
  }
  return context;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within AppLayout");
  }
  return context;
}
