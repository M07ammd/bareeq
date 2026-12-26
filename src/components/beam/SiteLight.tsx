"use client";

import { usePathname } from "next/navigation";
import { FiberBeam } from "./FiberBeam";
import { RibbonBeam } from "./RibbonBeam";

/** The light behind every page: the ribbon that runs through the home page, and the fixed beam on the others. */
export function SiteLight() {
  return usePathname() === "/" ? <RibbonBeam /> : <FiberBeam />;
}
