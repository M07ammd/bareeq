"use client";

import Image from "next/image";
import { useInView } from "motion/react";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";

/** The end of the home page: the ribbon of light runs into the logo's star, and the star lights the question. */
export function EndStar() {
  const star = useRef<HTMLDivElement>(null);
  const lit = useInView(star, { once: true, amount: 0.6 });
  return (
    <section aria-labelledby="cta-title" className="px-5 pb-24 pt-44 text-center sm:px-8 lg:pb-32 lg:pt-52">
      <div ref={star} id="end-star" className="end-star" data-lit={lit || undefined}>
        <Image src="/hero/star-cut.webp" alt="" width={800} height={784} sizes="(min-width: 900px) 24rem, 60vw" className="h-auto w-full" />
      </div>
      <h2 id="cta-title" className="title-end">
        <span className="chrome-text inline-block pt-[0.2em]">عندك فكرة</span>
        <br />
        <span className="chrome-text -mt-[0.2em] inline-block pt-[0.2em]">أو مشكلة في الشغل؟</span>
      </h2>
      <p className="lead mx-auto mb-8 mt-4 max-w-xl">احكيلنا، وهنقولك بصراحة نقدر نساعدك إزاي.</p>
      <Magnetic>
        <Button href="/contact" size="lg" variant="chrome">
          كلّمنا
        </Button>
      </Magnetic>
    </section>
  );
}
