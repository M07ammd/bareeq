"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircleMore, X } from "lucide-react";
import { socialLinks } from "@/components/ui/SocialIcons";

/** The floating contact button, bottom-left on every page: it opens every account set in siteConfig. */
export function ContactDock() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const links = socialLinks();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (!links.length) return null;

  return (
    <div
      ref={root}
      className="fixed bottom-5 left-5 z-40"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="contact-dock"
        aria-label={open ? "اقفل وسائل التواصل" : "تواصل معانا"}
        onClick={() => setOpen((o) => !o)}
        className="grid h-14 w-14 place-items-center !rounded-full text-void shadow-[0_12px_30px_-8px_rgb(102_199_255/0.7)] transition-transform hover:scale-105 focus-visible:scale-105"
        style={{ background: "var(--chrome-fill)" }}
      >
        {open ? <X aria-hidden className="h-6 w-6" /> : <MessageCircleMore aria-hidden className="h-7 w-7" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="contact-dock"
            aria-label="وسائل التواصل"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="win absolute bottom-[4.25rem] left-0 w-52 origin-bottom-left space-y-1 p-2"
          >
            {links.map(({ key, label, href, Icon }) => (
              <li key={key} className="list-none">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold text-text transition-colors hover:bg-electric/20 hover:text-ice focus-visible:bg-electric/20"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.05]">
                    <Icon />
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
