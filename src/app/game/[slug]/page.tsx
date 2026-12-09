import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GamePlayer from "@/components/GamePlayer";
import MoreLikeThis from "@/components/MoreLikeThis";
import GameComments from "@/components/GameComments";
import AdBanner from "@/components/AdBanner";
import { getGameBySlug } from "@/lib/queries";
import { getGameVotes, getMoreLikeThis } from "@/lib/gamePage";
import { getSeededGameStats } from "@/lib/seedStats";
import { formatCount, cleanCardExcerpt } from "@/lib/format";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}
const SITE = "https://arcadiagames.app";

type Params = { params: Promise<{ slug: string }> };

function cleanText(text: string | null | undefined) {
  return (text ?? "")
    .replace(/&rsquo;|&lsquo;|&#39;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function shortText(text: string | null | undefined, max = 155) {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) return { title: "Game not found", robots: { index: false } };

  const url = `${SITE}/game/${game.slug}`;
  const cleanSeoTitle = game.seoTitle?.replace(/\s*[-|—]\s*Arcadia\s*Games$/i, "").trim();
  const title =
    cleanSeoTitle || `Play ${game.title} Free Online — No Download (${game.category.name})`;
  const description = shortText(
    `Play ${game.title} free online on Arcadia Games! Instant ${game.category.name.toLowerCase()} browser game — no download, no sign-up, play on PC & mobile. ${cleanText(game.description)}`,
    158
  );

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: "Arcadia Games",
      title,
      description,
      images: [{ url: game.thumbnailUrl, width: 512, height: 384, alt: game.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [game.thumbnailUrl],
    },
  };
}

export default async function GamePage({ params }: Params) {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const [votes, more] = await Promise.all([
    getGameVotes(game.slug),
    getMoreLikeThis({ id: game.id, categoryId: game.categoryId }, 16),
  ]);

  const seeded = getSeededGameStats(game.slug, game.playCount, game.ratingAvg);
  const url = `${SITE}/game/${game.slug}`;
  const categoryUrl = `/category/${game.category.slug}`;

  const totalRealVotes = votes.likeCount + votes.dislikeCount;
  const realRatingValue =
    totalRealVotes >= 5
      ? Number((1 + 4 * (votes.likeCount / totalRealVotes)).toFixed(1))
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoGame",
        name: game.title,
        description: shortText(game.description, 300),
        url,
        image: game.thumbnailUrl,
        genre: game.category.name,
        gamePlatform: ["Web browser", "Desktop", "Mobile"],
        applicationCategory: "Game",
        operatingSystem: "Any",
        ...(game.developer ? { author: { "@type": "Organization", name: game.developer } } : {}),
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
        },
        ...(realRatingValue !== null
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: realRatingValue,
                ratingCount: totalRealVotes,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: game.category.name, item: `${SITE}${categoryUrl}` },
          { "@type": "ListItem", position: 3, name: game.title, item: url },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <article className="min-w-0">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-mute">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-arcade">Home</Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link href={categoryUrl} className="hover:text-arcade">{game.category.name}</Link>
            </li>
            <li aria-hidden>›</li>
            <li className="truncate text-fg" aria-current="page">{game.title}</li>
          </ol>
        </nav>

        <GamePlayer
          game={{
            slug: game.slug,
            title: game.title,
            thumbnailUrl: game.thumbnailUrl,
            iframeUrl: game.iframeUrl,
            width: game.width,
            height: game.height,
            likeCount: Math.max(votes.likeCount, seeded.likes),
            dislikeCount: Math.max(votes.dislikeCount, seeded.dislikes),
          }}
        />

        {/* Title + stats */}
        <header className="mt-6">
          <h1 className="font-display text-2xl font-bold text-fg sm:text-4xl">{game.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <Link
              href={categoryUrl}
              className="rounded-full bg-arcade/10 px-3 py-1 font-bold text-arcade ring-1 ring-arcade/40 hover:bg-arcade/20"
            >
              {game.category.name}
            </Link>
            {game.developer && (
              <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">
                by {game.developer}
              </span>
            )}
            <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">
              Browser — HTML5 / WebGL
            </span>
            {seeded.plays >= 100 && (
              <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">
                ▶ {seeded.plays.toLocaleString()} plays
              </span>
            )}
            {(votes.likeCount + votes.dislikeCount) >= 5 && (
              <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">
                👍 {votes.likeCount.toLocaleString()} · 👎 {votes.dislikeCount.toLocaleString()}
              </span>
            )}
          </div>
        </header>

        {/* About + How to play */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl bg-panel/70 p-5 ring-1 ring-edge">
            <h2 className="mb-2 font-display text-lg font-bold text-fg">About {game.title}</h2>
            <p className="text-sm leading-relaxed text-fg/85">
              {cleanCardExcerpt(cleanText(game.description), 1200)}
            </p>
          </section>
          {game.instructions && (
            <section className="rounded-2xl bg-panel/70 p-5 ring-1 ring-edge">
              <h2 className="mb-2 font-display text-lg font-bold text-fg">How to play</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-fg/85">{cleanText(game.instructions)}</p>
            </section>
          )}
        </div>

        {/* Original Editorial Context & Player Guide */}
        <section className="mt-5 rounded-2xl bg-panel/60 p-5 ring-1 ring-edge space-y-3">
          <h2 className="font-display text-base font-bold text-fg">
            Arcadia Review &amp; Playing Tips for {game.title}
          </h2>
          <p className="text-xs leading-relaxed text-mute">
            {game.title} is part of our curated{" "}
            <Link href={categoryUrl} className="font-semibold text-arcade hover:underline">
              {game.category.name} Games
            </Link>{" "}
            collection on ArcadiaGames.app. Every title is reviewed before listing to verify instant HTML5/WebGL browser compatibility across Windows, Mac, Chromebook, iPhone, and Android without external app downloads or mandatory in-game signups.
          </p>
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl bg-ink/60 p-3 ring-1 ring-edge">
              <p className="font-bold text-fg">🎯 Controls &amp; View</p>
              <p className="mt-1 text-mute">
                Use Fullscreen or Lights Off in the player bar above for distraction-free focus and responsive keyboard/touch support.
              </p>
            </div>
            <div className="rounded-xl bg-ink/60 p-3 ring-1 ring-edge">
              <p className="font-bold text-fg">☁️ Progress &amp; XP</p>
              <p className="mt-1 text-mute">
                Plays automatically award Arcadia XP and streaks locally—or sign in for free to sync your progress across devices.
              </p>
            </div>
            <div className="rounded-xl bg-ink/60 p-3 ring-1 ring-edge">
              <p className="font-bold text-fg">📘 Strategy Guides</p>
              <p className="mt-1 text-mute">
                Looking for winning tips? Explore our{" "}
                <Link href="/guides" className="font-semibold text-arcade hover:underline">
                  Browser Gaming Guides
                </Link>{" "}
                for tested picks and walkthrough advice.
              </p>
            </div>
          </div>
        </section>

        {/* AdSense Leaderboard Slot cleanly separated below editorial content */}
        <AdBanner format="horizontal" className="my-6" />

        {/* Tags */}
        {game.tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {game.tags.map((tag) => (
              <li key={tag.id}>
                <Link
                  href={`/search?tag=${tag.slug}`}
                  className="rounded-full bg-panel px-3 py-1 text-xs font-medium text-mute ring-1 ring-edge hover:text-fg hover:ring-arcade"
                >
                  #{tag.name}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-mute font-semibold">Explore more:</span>
          <Link href={categoryUrl} className="rounded-xl bg-panel px-3 py-1.5 font-semibold text-arcade ring-1 ring-edge hover:ring-arcade">
            Free {game.category.name} Games
          </Link>
          <Link href="/collection/trending-now" className="rounded-xl bg-panel px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-fg">
            Trending Online Games
          </Link>
          <Link href="/collection/multiplayer" className="rounded-xl bg-panel px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-fg">
            Multiplayer &amp; .io Games
          </Link>
          <Link href="/games" className="rounded-xl bg-panel px-3 py-1.5 font-semibold text-mute ring-1 ring-edge hover:text-fg">
            All Browser Games
          </Link>
        </div>

        {/* Comments, suggestions & issues */}
        <GameComments slug={game.slug} heading={`What players say about ${game.title}`} title={game.title} category={game.category.name} />
      </article>

      <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
        <AdBanner format="rectangle" />
        <MoreLikeThis games={more} />
      </aside>
    </div>
  );
}
