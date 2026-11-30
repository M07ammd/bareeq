"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type State = "online" | "offline" | "back";

/**
 * A small glass pill at the bottom of the screen when the connection drops ("the beam went dark"), with a
 * button to try again. When the connection returns it says so for a moment and leaves. Announced politely to
 * screen readers. The page itself stays usable; this only explains why something might not load.
 */
export function OfflineNotice() {
  const [state, setState] = useState<State>("online");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const goOffline = () => {
      if (timer.current) clearTimeout(timer.current);
      setState("offline");
    };
    const goOnline = () => {
      setState((s) => (s === "offline" ? "back" : s));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("online"), 3200);
    };
    if (!navigator.onLine) goOffline();
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return (
    <div role="status" aria-live="polite">
      <AnimatePresence>
        {state !== "online" && (
          <motion.div
            key="pill"
            className="offline-pill"
            data-online={state === "back"}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <span aria-hidden className="offline-dot" />
            <span>{state === "offline" ? "النت فصل. هنكمّل أول ما الاتصال يرجع." : "الاتصال رجع."}</span>
            {state === "offline" && (
              <button type="button" onClick={() => window.location.reload()} className="btn btn-glass !min-h-9 !px-4 !py-1.5 !text-sm">
                حاول تاني
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
