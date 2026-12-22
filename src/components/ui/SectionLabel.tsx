import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

/** The small line above every title on the site: the logo's star, then a few words. */
export function SectionLabel({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-3 text-sm text-text-muted md:text-base ${className}`}>
      <ChromeSparkle idSuffix={`label-${id}`} className="twinkle h-4 w-4 shrink-0" />
      {children}
    </p>
  );
}
