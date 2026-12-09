import type { Metadata } from "next";
import Link from "next/link";
import ContinuePlaying from "@/components/ContinuePlaying";
import GameGrid from "@/components/GameGrid";
import HeroSpotlight from "@/components/HeroSpotlight";
import AdBanner from "@/components/AdBanner";
import {
  getCategorySections,
  getHeroSlides,
  getNewReleases,
  getTrending,
} from "@/lib/queries";
import { getPublishedGameCount, roundedGameLabel } from "@/lib/stats";
import { TRENDING_TAGS, TRENDING_QUOTES, RESTRUCTURED_CATEGORY_META } from "@/lib/seoData";
import { GUIDES } from "@/lib/guidesData";

export const revalidate = 86400;

const SITE = "https://arcadiagames.app";

export async function generateMetadata(): Promise<Metadata> {
  const total = await getPublishedGameCount();
  const label = roundedGameLabel(total);

  const title = label
    ? `Arcadia Games — Play ${label} Free Online Games (ArcadiaGames.app)`
    : "Arcadia Games — Free Online Browser Games (ArcadiaGames.app)";
  const description = `Play ${label || "hundreds of"} free online games on Arcadia Games (ArcadiaGames.app) — multiplayer .io games, action, brain puzzles, online chess, ludo, racing & 3D WebGL. No download!`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: SITE },
    openGraph: {
      type: "website",
      url: SITE,
      siteName: "Arcadia Games",
      title,
      description,
      images: [
        {
          url: `${SITE}/web-app-manifest-512x512.png`,
          width: 512,
          height: 512,
          alt: "Arcadia Games logo",
        },
      ],
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function HomePage() {
  const [slides, trending, fresh, sections, total] = await Promise.all([
    getHeroSlides(),
    getTrending(13),
    getNewReleases(12),
    getCategorySections(13, 9),
    getPublishedGameCount(),
  ]);

  const seenSlugs = new Set([...slides.map((g) => g.slug), ...trending.map((g) => g.slug)]);
  const uniqueFresh = fresh.filter((g) => !seenSlugs.has(g.slug));
  const shownFresh = uniqueFresh.length >= 7 ? uniqueFresh : fresh;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Arcadia Games",
        alternateName: ["ArcadiaGames.app", "ArcadiaGames", "Arcadia Games Online"],
        url: SITE,
        logo: `${SITE}/web-app-manifest-512x512.png`,
        email: "contact@arcadiagames.app",
        sameAs: [
          "https://www.instagram.com/arcadiagames.app/",
          "https://www.youtube.com/@arcadiagamesapp",
        ],
      },
      {
        "@type": "WebSite",
        name: "Arcadia Games",
        alternateName: ["ArcadiaGames.app", "ArcadiaGames", "Arcadia Games Online"],
        url: SITE,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-6 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Compact Single-Line H1 + Brand Intro above the fold */}
      <header className="px-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-xl font-black tracking-tight text-fg sm:text-2xl">
            ArcadiaGames (Arcadia Games) — Play {roundedGameLabel(total) || "900+"} Free Online Games
          </h1>
          <Link href="/games" className="text-xs font-bold text-arcade hover:underline">
            Browse {roundedGameLabel(total) || "900+"} Games →
          </Link>
        </div>
        <p className="mt-1 text-xs text-mute sm:text-sm">
          Play free HTML5 &amp; 3D WebGL games on <strong className="text-fg">Arcadia Games (ArcadiaGames.app)</strong> —{" "}
          <Link href="/category/io" className="text-arcade hover:underline">.io multiplayer</Link>,{" "}
          <Link href="/category/action" className="text-arcade hover:underline">action</Link>,{" "}
          <Link href="/category/puzzle" className="text-arcade hover:underline">puzzles</Link>,{" "}
          <Link href="/category/driving" className="text-arcade hover:underline">driving</Link> &amp;{" "}
          <Link href="/collection/2-player" className="text-arcade hover:underline">2-player games</Link> with no downloads.
        </p>
      </header>

      {slides.length > 0 && <HeroSpotlight games={slides} />}

      <ContinuePlaying />

      {/* Trending Quotes Strip */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-arcade/10 via-panel/80 to-sun/10 p-4 ring-1 ring-edge">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-arcade/20 text-xs text-arcade">
              💡
            </span>
            <span className="font-medium text-fg/90 italic">
              &quot;{TRENDING_QUOTES[0].quote}&quot;
            </span>
          </div>
          <Link
            href={TRENDING_QUOTES[0].href}
            className="font-bold text-arcade hover:underline"
          >
            {TRENDING_QUOTES[0].tag} →
          </Link>
        </div>
      </section>

      <hr className="section-divider" />

      {/* "Not sure what to play?" banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-arcade/25 via-panel to-sun/20 p-6 ring-1 ring-edge sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-black text-fg sm:text-3xl">
              Not sure what to play?
            </h2>
            <p className="mt-1 text-sm text-mute">
              Let us pick a game for you. One click, no download.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="/api/random"
              rel="nofollow"
              className="inline-flex items-center gap-2 rounded-2xl bg-arcade px-5 py-3 text-sm font-extrabold text-ink shadow-lg transition-all hover:scale-105 hover:brightness-110 active:scale-95"
            >
              🎲 Surprise me
            </a>
            <a
              href="/api/random?mode=quick"
              rel="nofollow"
              className="inline-flex items-center gap-2 rounded-2xl bg-panel px-5 py-3 text-sm font-extrabold text-fg ring-1 ring-edge transition-all hover:scale-105 hover:ring-sun hover:text-sun active:scale-95"
            >
              ☕ Quick 5-minute game
            </a>
          </div>
        </div>
      </section>

      {trending.length > 0 && (
        <GameGrid
          title="Top Picks"
          subtitle="The most played and top rated titles right now"
          icon="⭐"
          games={trending}
          bento
        />
      )}

      {/* Google AdSense In-Feed Slot */}
      <AdBanner format="auto" className="my-8" />

      <hr className="section-divider" />

      {shownFresh.length > 0 && (
        <GameGrid
          title="New Releases"
          subtitle="Fresh games added this week across all genres"
          icon="✨"
          games={shownFresh}
          bento
        />
      )}

      {/* Category Hub Grid */}
      <section className="mt-12 rounded-3xl bg-panel/50 p-6 ring-1 ring-edge sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-fg sm:text-3xl">
              🎮 Browse by Category
            </h2>
            <p className="mt-1 text-xs text-mute">
              Find exactly what you want to play
            </p>
          </div>
          <Link
            href="/games"
            className="rounded-xl bg-arcade px-4 py-2 text-xs font-bold text-ink transition hover:brightness-110"
          >
            All Games Directory →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Object.entries(RESTRUCTURED_CATEGORY_META).map(([slug, meta]) => (
            <Link
              key={slug}
              href={`/category/${slug}`}
              className="group flex flex-col items-center justify-center rounded-2xl bg-ink/70 p-4 text-center ring-1 ring-edge transition hover:-translate-y-1 hover:ring-arcade/70"
            >
              <span className="text-3xl transition-transform group-hover:scale-110">
                {meta.icon}
              </span>
              <span className="mt-2 text-xs font-bold text-fg capitalize group-hover:text-arcade">
                {slug}
              </span>
              <span className="mt-0.5 line-clamp-1 text-[10px] text-mute">
                {meta.tagline}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <hr className="section-divider" />

      {sections.map((section) => (
        <GameGrid
          key={section.category.slug}
          title={section.category.name}
          games={section.games}
          href={`/category/${section.category.slug}`}
          moreLabel={`More ${section.category.name}`}
          bento
        />
      ))}

      {/* SEO Keyword-Rich Footer Section — boosts search rankings & internal linking */}
      <section className="rounded-3xl bg-panel/40 p-6 ring-1 ring-edge sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-black text-fg mb-2">
            Why Play Free Online Games on Arcadia Games?
          </h2>
          <p className="text-sm text-mute mb-5">
            Welcome to <strong className="text-fg">Arcadia Games (ArcadiaGames.app)</strong>, your instant{" "}
            <strong className="text-fg">online gaming website</strong> to play {roundedGameLabel(total) || "hundreds of"} free HTML5 &amp; 3D WebGL games online on desktop, Chromebook, or mobile with no downloads.
          </p>
          <ul className="grid gap-2.5 sm:grid-cols-2 text-sm">
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Free online games &amp; browser games</strong> <span className="text-mute">— no download, no installation, instant play</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Works on Chromebook &amp; low-end PCs</strong> <span className="text-mute">— lightweight HTML5 games that load fast anywhere</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Live multiplayer &amp; .io arena games</strong> <span className="text-mute">— compete online in real time against players worldwide</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Brain games, puzzle, chess &amp; ludo</strong> <span className="text-mute">— train your mind with sort puzzles, mahjong, chess &amp; board classics</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Action, shooting &amp; stickman games</strong> <span className="text-mute">— fast-paced combat, sniper challenges, and 3D FPS arenas</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">2 player &amp; co-op games</strong> <span className="text-mute">— share a keyboard or challenge a friend on the same screen</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Driving, racing &amp; simulator games</strong> <span className="text-mute">— realistic 3D car stunts, truck driving &amp; parking sims</span></span></li>
            <li className="flex items-start gap-2"><span className="mt-0.5 text-arcade">✅</span><span><strong className="text-fg">Cloud save progress &amp; XP</strong> <span className="text-mute">— save your level, streak, and game progress across devices</span></span></li>
          </ul>
        </div>

        <div className="border-t border-edge pt-5">
          <h2 className="font-display text-lg font-extrabold text-fg mb-3">
            Trending Tags &amp; Collections
          </h2>
          <div className="mb-4 flex flex-wrap gap-2">
            {TRENDING_TAGS.map((tag) => (
              <Link
                key={tag.href}
                href={tag.href}
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-bold text-fg ring-1 ring-edge transition hover:bg-arcade hover:text-ink hover:ring-arcade"
              >
                <span>{tag.label}</span>
              </Link>
            ))}
          </div>
          <h2 className="font-display text-lg font-extrabold text-fg mb-3">
            Popular Game Categories &amp; Trending Collections
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/collection/trending-now" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🔥 Trending Online Games</Link>
            <Link href="/collection/multiplayer" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🌐 Multiplayer Games</Link>
            <Link href="/category/io" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">⚡ .io Games</Link>
            <Link href="/category/action" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">💥 Action Games</Link>
            <Link href="/category/puzzle" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🧠 Brain &amp; Puzzle Games</Link>
            <Link href="/category/board" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">♟️ Chess, Ludo &amp; Board Games</Link>
            <Link href="/category/shooting" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🎯 Shooting Games</Link>
            <Link href="/category/driving" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🏎️ Car &amp; Driving Games</Link>
            <Link href="/category/stickman" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🥷 Stickman Games</Link>
            <Link href="/collection/2-player" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">👥 2 Player Games</Link>
            <Link href="/collection/3d" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">🧊 3D WebGL Games</Link>
            <Link href="/guides" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-arcade hover:ring-arcade">📘 Gaming Guides</Link>
            <Link href="/games" className="rounded-xl bg-ink px-3 py-1.5 font-semibold text-arcade ring-1 ring-arcade/40 hover:bg-arcade hover:text-ink">🎮 Full Games Directory</Link>
          </div>
        </div>

        <div className="border-t border-edge pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-fg">
              📘 Featured Editorial Gaming Guides
            </h2>
            <Link href="/guides" className="text-xs font-bold text-arcade hover:underline">
              All {GUIDES.length} Guides →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {GUIDES.slice(0, 4).map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group rounded-2xl bg-ink/80 p-4 ring-1 ring-edge transition hover:ring-arcade"
              >
                <p className="text-xs font-bold text-fg group-hover:text-arcade line-clamp-2">
                  {guide.title}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-mute line-clamp-2">
                  {guide.intro}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
