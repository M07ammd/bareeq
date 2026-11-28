"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { navCta, navLinks } from "@/data/navigation";
import { Button } from "@/components/ui/Button";

export function MobileMenu({
  open,
  activeHref,
  onSelect,
  onClose,
}: {
  open: boolean;
  activeHref?: string;
  onSelect?: (href: string) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="win mx-auto mt-2 max-w-6xl p-4 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((l) => {
              const isActive = activeHref === l.href;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => {
                      onSelect?.(l.href);
                      onClose();
                    }}
                    className={`flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-lg font-bold transition-all ${
                      isActive
                        ? "bg-electric/15 text-text shadow-[inset_0_0_0_1px_rgb(102_199_255/0.4)]"
                        : "text-text-muted hover:bg-white/5 hover:text-text"
                    }`}
                  >
                    <span>{l.label}</span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-ice shadow-[0_0_10px_rgb(102_199_255)]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Button
            href={navCta.href}
            onClick={() => {
              onSelect?.(navCta.href);
              onClose();
            }}
            size="lg"
            className="mt-3 w-full"
          >
            {navCta.label}
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
