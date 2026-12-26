import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // service/showcase photos are served from Unsplash's CDN (see src/lib/images.ts)
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  // three ships ESM that must be transpiled for the App Router bundler
  transpilePackages: ["three"],
  // films, covers and the 3D scenes' files rarely change: let browsers keep them for a week (a replaced one needs a new
  // file name to show at once)
  async headers() {
    return ["/showcase/:file*", "/videos/:file*", "/brand/:file*", "/hero/:file*", "/services-stage/:file*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
    }));
  },
  // the queue and loyalty services were renamed; keep the old links working
  async redirects() {
    return [
      { source: "/services/nobtak", destination: "/services/nedaa", permanent: true },
      { source: "/services/raseed", destination: "/services/loyalty", permanent: true },
    ];
  },
};

export default nextConfig;
