"use client";

import { useEffect, useState } from "react";

export function useActiveSection(sectionIds: readonly string[]): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? "about");

  useEffect(() => {
    if (sectionIds.length === 0) return;

    const handleScroll = () => {
      // Reliably highlight the final section when scrolled to page bottom
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 28;
      if (atBottom) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const scrollMarker = window.scrollY + window.innerHeight * 0.34;
      let current = sectionIds[0];

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= scrollMarker) {
          current = id;
        }
      }

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sectionIds]);

  return activeId;
}
