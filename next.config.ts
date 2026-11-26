import type { NextConfig } from "next";
import { buildContentSecurityPolicy } from "./src/lib/security-headers";

const isProduction = process.env.NODE_ENV === "production";

const securityHeaders = [
  ...(!isProduction ? [{ key: "Content-Security-Policy", value: buildContentSecurityPolicy() }] : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  ...(isProduction
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
    : []),
];

const nextConfig: NextConfig = {
  agentRules: false,
  // Do not advertise the framework in the X-Powered-By header.
  poweredByHeader: false,
  // Hide the "N" development badge in the corner while running `npm run dev`.
  devIndicators: false,
  // Never ship source maps of the server/browser code to visitors.
  productionBrowserSourceMaps: false,
  experimental: { serverActions: { bodySizeLimit: "256kb" } },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/uploads/:file(.*\\.pdf)",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
          { key: "Content-Security-Policy", value: "sandbox; default-src 'none'" },
        ],
      },
      {
        source: "/:page(subscribe|unsubscribe)/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      // The dashboard, login page and every API response must never be cached by browsers or proxies.
      {
        source: "/app/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        source: "/auth/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
    ];
  },

  async redirects() {
    return [
      { source: "/reports", destination: "/articles", permanent: false },
      { source: "/reports/:slug", destination: "/articles/:slug", permanent: false },
    ];
  },
};

export default nextConfig;
