"use client";

import { useRef } from "react";
import type { Locale, Room } from "@/data/universe";
import { ICON_PATHS } from "@/components/three/hero/iconPaths";

type Props = {
  rooms: Room[];
  locale: Locale;
  label: string;
  activeIndex: number;
  hoveredIndex: number | null;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
};

/**
 * The keyboard and screen-reader way to pick a room (the 3D portals mirror it).
 * A WAI-ARIA tab list: arrow keys follow the reading direction, Home/End jump to the ends.
 */
export function RoomSelector({ rooms, locale, label, activeIndex, hoveredIndex, onSelect, onHover }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const rtl = locale === "ar";

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = rooms.length;
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    let next: number | null = null;
    if (e.key === forward || e.key === "ArrowDown") next = (activeIndex + 1) % n;
    if (e.key === back || e.key === "ArrowUp") next = (activeIndex - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    onSelect(next);
    refs.current[next]?.focus();
  };

  const active = rooms[activeIndex];

  return (
    <div>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2" onKeyDown={onKeyDown}>
        {rooms.map((room, i) => {
          const selected = i === activeIndex;
          const lit = selected || i === hoveredIndex;
          return (
            <button
              key={room.id}
              ref={(el) => void (refs.current[i] = el)}
              type="button"
              role="tab"
              id={`room-tab-${room.id}`}
              aria-selected={selected}
              aria-controls="room-line"
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(i)}
              onPointerEnter={() => onHover(i)}
              onPointerLeave={() => onHover(null)}
              className="room-tab flex min-h-11 items-center gap-2.5 rounded-full border px-4 py-2 text-sm transition-[border-color,background-color,color] duration-300"
              style={
                {
                  "--accent": room.light,
                  borderColor: lit ? `color-mix(in oklab, ${room.light} 70%, transparent)` : "var(--color-line)",
                  background: selected ? `color-mix(in oklab, ${room.light} 12%, transparent)` : "transparent",
                  color: lit ? "var(--color-text)" : "var(--color-text-muted)",
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 48 48" className="h-[18px] w-[18px] shrink-0" fill="none" aria-hidden focusable="false">
                <path d={ICON_PATHS[room.icon]} stroke={lit ? room.light : "currentColor"} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{room.name[locale]}</span>
            </button>
          );
        })}
      </div>
      <p
        id="room-line"
        role="tabpanel"
        aria-labelledby={`room-tab-${active.id}`}
        aria-live="polite"
        className="mt-3 min-h-[3.2em] max-w-[44ch] text-sm leading-relaxed text-text-muted"
      >
        {active.line[locale]}
      </p>
    </div>
  );
}
