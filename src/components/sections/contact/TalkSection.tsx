"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialRow } from "@/components/ui/SocialIcons";
import { ContactForm } from "./ContactForm";
import type { Talk } from "./scene";

/** The contact page: a form, and beside it two speech bubbles that light up with every answer. */
export function TalkSection() {
  const reduced = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const talk = useRef<Talk>({ done: [false, false, false, false, false], typed: 0 });
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
  const onAnswers = useCallback((done: boolean[], typed: boolean) => {
    talk.current = { done, typed: typed ? performance.now() : talk.current.typed };
  }, []);

  useEffect(() => {
    const sheet = canvas.current;
    if (!sheet) return;
    let gone = false;
    let destroy = () => {};
    import("./scene")
      .then(({ createTalk }) => createTalk({ canvas: sheet, still: reduced, talk: () => talk.current, onReady: () => !gone && setState("ready") }))
      .then((stop) => (gone ? stop() : (destroy = stop)))
      .catch((error) => {
        console.warn("[TalkSection] no 3D here", error);
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
      destroy();
    };
  }, [reduced]);

  return (
    <section aria-labelledby="contact-title" className="talk">
      <div className="talk-head">
        <SectionLabel id="contact">كلّمنا</SectionLabel>
        <h1 id="contact-title" className="bright-text">
          يلا نبدأ.
        </h1>
        <p>احكيلنا عن شغلك، والباقي علينا.</p>
      </div>
      <div className="talk-scene" aria-hidden data-state={state}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {state === "failed" ? <img src="/contact/talk.webp" alt="" width={1100} height={950} /> : <canvas ref={canvas} />}
      </div>
      <div className="talk-form">
        <Suspense fallback={<div className="talk-wait" aria-busy="true" />}>
          <ContactForm onAnswers={onAnswers} />
        </Suspense>
      </div>
      <div className="talk-more">
        <p>أو لاقينا هنا:</p>
        <SocialRow />
      </div>
    </section>
  );
}
