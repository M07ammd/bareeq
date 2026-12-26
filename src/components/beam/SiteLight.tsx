"use client";

import { usePathname } from "next/navigation";
import { opensOnStage } from "@/components/services/stage/items";
import { FiberBeam } from "./FiberBeam";
import { RibbonBeam } from "./RibbonBeam";
import { aboutRoute, contactRoute, homeRoute, serviceRoute } from "./routes";

/** The light behind every page: a ribbon that runs through the page where a route is laid for it, and the fixed beam on the others. */
export function SiteLight() {
  const path = usePathname();
  if (path === "/") return <RibbonBeam key={path} route={homeRoute} />;
  if (path === "/about") return <RibbonBeam key={path} route={aboutRoute} />;
  if (path === "/contact") return <RibbonBeam key={path} route={contactRoute} />;
  if (opensOnStage(path.replace("/services/", ""))) return <RibbonBeam key={path} route={serviceRoute} />;
  return <FiberBeam />;
}
