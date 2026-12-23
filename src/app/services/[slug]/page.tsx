import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, services } from "@/data/services";
import { buildMetadata } from "@/lib/metadata";
import { ServicePageTemplate } from "@/components/services/ServicePageTemplate";
import { MenuServicePage } from "@/components/services/menu/MenuServicePage";

/** services with a page of their own; every other slug uses the shared template */
const customPages: Record<string, typeof MenuServicePage> = {
  menu: MenuServicePage,
};

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return buildMetadata({
    title: service.seoTitle,
    shareTitle: service.shareTitle,
    description: service.seoDescription,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const Custom = customPages[service.slug];
  return Custom ? <Custom service={service} /> : <ServicePageTemplate service={service} />;
}
