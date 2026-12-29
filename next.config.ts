import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { HIDDEN_SLUGS } from "./src/lib/hidden";

initOpenNextCloudflareForDev();

// Old game pages that Google still lists, sent to the same or closest live page.
const movedGames: Record<string, string> = {
  "chips-bakery-simulator-86569": "/game/chips-bakery-simulator",
  "escape-the-giant-school-3d-86273": "/game/escape-the-giant-school-3d",
  "police-car-stunt-challenge-85566": "/game/police-car-stunt-challenge",
  "ragdoll-rush-3d-sky-race-86078": "/game/ragdoll-rush-3d-sky-race",
  "shark-rampage-86842": "/game/shark-rampage",
  "snow-rush-3d-86037": "/game/snow-rush-3d",
  "vesper-survival-mod-86898": "/game/vesper-survival-mod",
  "chess-master-3d-club": "/game/master-chess-multiplayer-640",
  "highway-moto-traffic-rider-3d": "/game/highway-traffic-racer-3d-85804",
  "airport-clash-3d-515": "/category/shooting",
  "subway-clash-3d-98": "/category/shooting",
  "fps-strike-multiplayer-3d": "/category/shooting",
  "fps-strike-og3d": "/category/shooting",
  "warstrike-og3d": "/category/shooting",
  "resident-evil-4-2-5d-fps-86751": "/category/shooting",
  "doom-eternal-platformer-86610": "/category/shooting",
  "box-press-puzzle-86515": "/category/puzzle",
  "crush-yard-tycoon-86201": "/collection/tycoon",
  "mimi-fish-market-87250": "/category/simulation",
  "mini-tanks-io-673": "/category/io",
};

// Hidden games that Google has shown in search, sent to a similar game.
// Temporary redirects, and only while the game is hidden.
const hiddenGames: Record<string, string> = {
  "3d-bus-parking-17233": "puzzle-parking-3d-21575",
  "basketball-strike-1741": "basketball-stars",
  "city-runner-3d-io-21003": "backflip-master-parkour-stunts",
  "do-not-fall-io-18759": "hexfall-io",
  "evo-city-driving-10579": "city-car-driving-game-37620",
  "shooter-zombie-survival-87536": "zombie-survival-last-stand-75910",
  "stickman-climber-25189": "the-high-climb-86137",
};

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
      ...Object.entries(movedGames).map(([slug, destination]) => ({
        source: `/game/${slug}`,
        destination,
        permanent: true,
      })),
      ...Object.entries(hiddenGames)
        .filter(([slug]) => HIDDEN_SLUGS.includes(slug))
        .map(([slug, target]) => ({
          source: `/game/${slug}`,
          destination: `/game/${target}`,
          permanent: false,
        })),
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
