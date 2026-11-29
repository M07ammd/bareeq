/**
 * A Y2K "window": glass body, chrome edge and a title bar with a short Latin label and three chrome dots.
 * The label is decorative (hidden from screen readers); put real headings inside the body.
 */
export function Window({
  label,
  className = "",
  bodyClassName = "p-6 md:p-8",
  children,
  as: Tag = "div",
}: {
  label?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
  as?: "div" | "article" | "section";
}) {
  return (
    <Tag className={`win ${className}`}>
      {label !== undefined && (
        <div className="win-bar" aria-hidden>
          <span className="label truncate">{label}</span>
          <span className="win-dots">
            <i />
            <i />
            <i />
          </span>
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </Tag>
  );
}
