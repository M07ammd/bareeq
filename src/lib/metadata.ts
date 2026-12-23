import type { Metadata } from "next";
import { siteConfig } from "@/data/site-config";

export const SHARE_IMAGE = { url: "/brand/share-frame.jpg", width: 1200, height: 630, alt: "BAREEQ" };

/** Builds consistent page metadata. Canonical is only emitted when a production domain is configured. */
export function buildMetadata(opts: {
  /** The browser tab: short, the layout adds the brand after it. Leave it out for the brand alone. */
  title?: string;
  /** The bold line of a shared link. */
  shareTitle: string;
  description: string;
  path: string;
}): Metadata {
  const { title, shareTitle, description, path } = opts;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: siteConfig.siteUrl ? { canonical: path } : undefined,
    openGraph: {
      title: shareTitle,
      description,
      url: siteConfig.siteUrl ? path : undefined,
      siteName: siteConfig.name,
      locale: "ar_EG",
      type: "website",
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [SHARE_IMAGE] },
  };
}
