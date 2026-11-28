"use client";

import { motion } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Headline reveal: each word rises out of a mask when the headline scrolls into view.
 * Splits on spaces only (never letters), so Arabic letter-joining stays intact.
 * The full text is exposed once to screen readers; the animated words are hidden from them.
 *
 * Visibility is watched on the whole headline, not on each word: a word that starts below its clipping mask
 * is invisible to IntersectionObserver and would never be revealed.
 */
export function SplitReveal({ text, delay = 0, wordClassName = "" }: { text: string; delay?: number; wordClassName?: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden initial="hidden" whileInView="shown" viewport={{ once: true, margin: "-60px" }}>
        {words.map((w, i) => (
          <span key={`${w}-${i}`}>
            <span className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-bottom">
              <motion.span
                className={`inline-block ${wordClassName}`}
                variants={{
                  hidden: { y: "115%" },
                  shown: { y: 0, transition: { duration: 0.85, ease, delay: delay + i * 0.07 } },
                }}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </motion.span>
    </>
  );
}
