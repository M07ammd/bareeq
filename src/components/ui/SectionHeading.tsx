import { Reveal } from "@/components/animations/Reveal";
import { SplitReveal } from "@/components/animations/SplitReveal";

type Props = {
  title: string;
  description?: string;
  /** kept for compatibility; every section is dark now */
  tone?: "light" | "dark";
  align?: "start" | "center";
  id?: string;
  as?: "h1" | "h2";
  /** short Latin label shown above the title, e.g. "SERVICES" (decorative, hidden from screen readers) */
  label?: string;
};

/** Section title in chrome lettering, with an optional Y2K label and a description. */
export function SectionHeading({ title, description, align = "start", id, as: Tag = "h2", label }: Props) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {label && (
        <p aria-hidden className={`label mb-5 flex items-center gap-3 ${center ? "justify-center" : ""}`}>
          <span className="hidden h-px w-8 bg-chrome/50 sm:inline-block" />
          {label}
        </p>
      )}
      <Tag id={id} className="text-[2.1rem] font-extrabold leading-[1.3] text-text md:text-[3.4rem]">
        {/* chrome finish per word: background-clip text must sit on the element that moves */}
        <SplitReveal text={title} wordClassName="chrome-text" />
      </Tag>
      {description && (
        <Reveal delay={0.25} y={16}>
          <p className={`mt-5 text-lg leading-[1.9] text-text-muted md:text-xl ${center ? "mx-auto" : ""} max-w-2xl`}>
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
