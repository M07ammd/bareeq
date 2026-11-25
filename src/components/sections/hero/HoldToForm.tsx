"use client";

import { forwardRef } from "react";
import type { LiquidDrive } from "@/components/three/liquid/LiquidIdea";

type Props = {
  drive: React.RefObject<LiquidDrive>;
  idle: string;
  done: string;
  label: string;
  disabled?: boolean;
};

/**
 * Press-and-hold control for the opening scene. Its ring fills from `--form`, which the 3D loop writes on the
 * wrapper every frame, so it needs no React re-renders. Works with mouse, touch and keyboard (Space / Enter).
 */
export const HoldToForm = forwardRef<HTMLDivElement, Props>(function HoldToForm({ drive, idle, done, label, disabled }, ref) {
  if (disabled) return null;
  const set = (v: boolean) => void (drive.current.hold = v);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      set(true);
    }
  };
  const onKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") set(false);
  };

  return (
    <div ref={ref} className="hold-to-form flex items-center gap-4" style={{ "--form": 0 } as React.CSSProperties}>
      <button
        type="button"
        data-hold
        aria-label={label}
        onPointerDown={() => set(true)}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={() => set(false)}
        onContextMenu={(e) => e.preventDefault()}
        className="hold-ring relative grid h-14 w-14 shrink-0 place-items-center rounded-full"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden focusable="false">
          {/* the BAREEQ four-point star */}
          <path d="M12 2c.9 5.2 3.6 8.4 9 10-5.4 1.6-8.1 4.8-9 10-.9-5.2-3.6-8.4-9-10 5.4-1.6 8.1-4.8 9-10z" fill="currentColor" />
        </svg>
      </button>
      <span aria-hidden className="relative grid text-sm text-text-muted">
        <span className="hold-idle col-start-1 row-start-1">{idle}</span>
        <span className="hold-done col-start-1 row-start-1 text-text">{done}</span>
      </span>
    </div>
  );
});
