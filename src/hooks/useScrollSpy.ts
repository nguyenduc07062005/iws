import { useEffect, useMemo, useState } from "react";

export function useScrollSpy(sectionIds: string[], offsetPx = 120) {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? "");

  const ids = useMemo(() => sectionIds.filter(Boolean), [sectionIds]);

  useEffect(() => {
    if (ids.length === 0) return;

    const container = document.getElementById("app-scroll") || window;

    const onScroll = () => {
      let current = ids[0];

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        if (rect.top <= offsetPx) current = id;
      }

      setActiveId(current);
    };

    onScroll();

    
    if (container instanceof HTMLElement) {
      container.addEventListener("scroll", onScroll, { passive: true });
      return () => container.removeEventListener("scroll", onScroll);
    }

    
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids, offsetPx]);

  return activeId;
}
