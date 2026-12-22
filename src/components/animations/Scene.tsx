/**
 * Section transition wrapper: a section rises out of depth as it enters and settles back a little as it leaves.
 * Pure CSS (.scene in globals.css, a scroll-driven animation), so it runs off the main thread and costs no JS.
 * Browsers without animation-timeline, and reduced motion, show the section as is.
 */
export function Scene({ children }: { children: React.ReactNode }) {
  return <div className="scene">{children}</div>;
}
