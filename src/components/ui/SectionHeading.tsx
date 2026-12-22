import { Reveal } from "@/components/animations/Reveal";
import { SplitReveal } from "@/components/animations/SplitReveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

type Props = {
  id: string;
  /** the small line above the title */
  label: string;
  title: string;
  description?: string;
  /** "h1" when the section opens a page: it then takes the hero title size */
  as?: "h1" | "h2";
};

/** The opening of every section, built like the hero: star + small line, chrome title, description, on the reading side. */
export function SectionHeading({ id, label, title, description, as: Tag = "h2" }: Props) {
  return (
    <div className="max-w-3xl">
      <SectionLabel id={id}>{label}</SectionLabel>
      <Tag id={id} className={`mt-4 text-text ${Tag === "h1" ? "title-hero" : "title-section"}`}>
        {/* chrome finish per word: background-clip text must sit on the element that moves */}
        <SplitReveal text={title} wordClassName="chrome-text" />
      </Tag>
      {description && (
        <Reveal delay={0.25} y={16}>
          <p className="lead mt-5 max-w-2xl">{description}</p>
        </Reveal>
      )}
    </div>
  );
}
