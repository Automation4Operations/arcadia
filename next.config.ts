import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const config: NextConfig = {
  // Thumbnails are pre-sized WebP files served from Cloudflare R2's CDN, so no image optimizer is needed.
  images: { unoptimized: true },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "header", key: "x-forwarded-proto", value: "http" }],
        destination: "https://arcadiagames.app/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.arcadiagames.app" }],
        destination: "https://arcadiagames.app/:path*",
        permanent: true,
      },
      {
        source: "/games/:slug",
        destination: "/game/:slug",
        permanent: true,
      },
      {
        source: "/collection/live-multiplayer",
        destination: "/collection/multiplayer",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/game/:slug*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // After you set up your games domain, add this (replace the domain):
          // { key: "Content-Security-Policy", value: "frame-src https://games.yourdomain.com;" },
        ],
      },
    ];
  },
};

export default config;
