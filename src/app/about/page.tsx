import type { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";

export const metadata: Metadata = {
  title: "About Us & DMCA Compliance",
  description:
    "Learn about Arcadia Games (arcadiagames.app), our authorized HTML5 and 3D WebGL browser game catalog, and DMCA copyright compliance.",
  alternates: { canonical: "https://arcadiagames.app/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 text-fg">
      <div className="rounded-3xl bg-panel p-8 ring-1 ring-edge shadow-2xl space-y-6">
        <p className="text-xs font-extrabold uppercase tracking-wider text-arcade">
          Official Portal Information
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-fg">
          About Arcadia Games
        </h1>

        <p className="text-sm text-mute leading-relaxed">
          <strong className="text-fg">Arcadia Games (arcadiagames.app)</strong> is a free HTML5 and 3D WebGL browser
          game portal. Play action, racing, puzzle, multiplayer .io, and classic board games directly in your browser on
          PC, Chromebook, or mobile with zero downloads required.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-2xl bg-ink p-4 ring-1 ring-edge">
            <h2 className="font-display text-sm font-bold text-sun">Instant Browser Play</h2>
            <p className="mt-1 text-xs text-mute">
              No installations or plugins. Launch HTML5 and WebGL games directly in your tab.
            </p>
          </div>
          <div className="rounded-2xl bg-ink p-4 ring-1 ring-edge">
            <h2 className="font-display text-sm font-bold text-arcade">Authorized Game Feeds</h2>
            <p className="mt-1 text-xs text-mute">
              Games are curated and embedded through authorized HTML5 publishing partners including Playgama and GameMonetize.
            </p>
          </div>
          <div className="rounded-2xl bg-ink p-4 ring-1 ring-edge">
            <h2 className="font-display text-sm font-bold text-fg">Desktop &amp; Mobile Ready</h2>
            <p className="mt-1 text-xs text-mute">
              Supports keyboard and mouse on laptops as well as touch controls on phones and tablets.
            </p>
          </div>
        </div>

        <hr className="border-edge" />

        <div className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-fg">
            Editorial Curation &amp; Quality Standards
          </h2>
          <p className="text-sm text-mute leading-relaxed">
            Unlike automated link dumps, Arcadia Games actively audits every listed game for browser compatibility,
            mobile touch responsiveness, fast loading performance, and instant guest access without third-party signup
            walls. Our team also publishes original{" "}
            <Link href="/guides" className="text-arcade underline">
              browser gaming guides, controls tips, and strategy walkthroughs
            </Link>{" "}
            to help players find and master the best games in each category.
          </p>
        </div>

        <hr className="border-edge" />

        <div className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-fg">
            Intellectual Property &amp; DMCA Takedown Notice
          </h2>
          <p className="text-sm text-mute leading-relaxed">
            All third-party games published on Arcadia Games are embedded via authorized distribution feeds (including
            Playgama and GameMonetize) and remain the copyrighted property of their respective creators and studios.
          </p>
          <p className="text-sm text-mute leading-relaxed">
            Arcadia Games respects the intellectual property rights of others and complies with the Digital Millennium
            Copyright Act (DMCA). If you are a copyright owner or authorized agent and believe any content on our
            platform infringes upon your copyrights, please send a notice containing the game URL and proof of ownership
            to our official compliance desk:
          </p>
          <div className="inline-flex items-center gap-3 rounded-2xl bg-ink px-5 py-3.5 ring-1 ring-arcade/50">
            <span className="text-lg">📧</span>
            <a href="mailto:contact@arcadiagames.app" className="font-mono text-sm font-bold text-sun hover:underline">
              contact@arcadiagames.app
            </a>
          </div>
          <p className="text-xs text-mute">Valid removal requests are processed and removed within 24–48 hours.</p>
        </div>

        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-arcade px-5 py-2.5 text-xs font-extrabold text-ink transition hover:brightness-110"
          >
            ← Back to Games
          </Link>
        </div>
      </div>

      <AdBanner format="auto" className="mt-8" />
    </div>
  );
}
