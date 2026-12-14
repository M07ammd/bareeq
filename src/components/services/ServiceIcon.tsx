import { BrainCircuit, Clapperboard, Gift, MapPin, ReceiptText, Shapes, ShoppingBag, TicketCheck, UtensilsCrossed, Workflow, type LucideIcon } from "lucide-react";
import type { IconKey } from "@/data/services";

/** One Lucide icon per service. */
const icons: Record<IconKey, LucideIcon> = {
  brain: BrainCircuit,
  flow: Workflow,
  queue: TicketCheck,
  card: Gift,
  pin: MapPin,
  film: Clapperboard,
  motion: Shapes,
  menu: UtensilsCrossed,
  store: ShoppingBag,
  pos: ReceiptText,
};

/**
 * A service's icon (Lucide line icons), drawn in ice blue with a soft glow so it reads on the dark glass
 * discs (.icon-disc) and on photos. Pass a color class to override.
 */
export function ServiceIcon({ name, className = "h-10 w-10" }: { name: IconKey; className?: string }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" focusable="false" strokeWidth={1.75} className={`service-icon ${className}`} />;
}
