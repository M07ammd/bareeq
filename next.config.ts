import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/** Everything the pages may load. A new outside picture, film or script needs its address here, or the browser blocks it. */
const contentPolicy = [
  "default-src 'self'",
  // Next puts its page data in inline scripts, and these pages are static, so there is no per-visit nonce to allow them by
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://i.ytimg.com",
  "font-src 'self'",
  `connect-src 'self' blob:${dev ? " ws:" : ""}`,
  "media-src 'self'",
  "frame-src https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // no other site may show this one inside itself
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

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
    const kept = ["/showcase/:file*", "/videos/:file*", "/brand/:file*", "/hero/:file*", "/services-stage/:file*", "/spark/:file*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
    }));
    return [{ source: "/:path*", headers: securityHeaders }, ...kept];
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
