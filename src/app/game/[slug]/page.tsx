import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GamePlayer from "@/components/GamePlayer";
import MoreLikeThis from "@/components/MoreLikeThis";
import GameComments from "@/components/GameComments";
import AdBanner from "@/components/AdBanner";
import { getGameBySlug } from "@/lib/queries";
import { getCollection } from "@/lib/collections";
import { getMoreLikeThis } from "@/lib/gamePage";
import { formatCount, cleanCardExcerpt } from "@/lib/format";

export const dynamic = "force-dynamic";

const SITE = "https://arcadiagames.app";

type Params = { params: Promise<{ slug: string }> };

function cleanText(text: string | null | undefined) {
  return (text ?? "")
    .replace(/&rsquo;|&lsquo;|&#39;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&mdash;/g, "-")
    .replace(/&ndash;/g, "-")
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
  const cleanSeoTitle = game.seoTitle?.replace(/\s*[-|]\s*Arcadia\s*Games$/i, "").trim();
  const title =
    cleanSeoTitle || `Play ${game.title} Free Online - No Download (${game.category.name})`;
  const description = shortText(
    `Play ${game.title} free online on Arcadia Games! Instant ${game.category.name.toLowerCase()} browser game — no download, no sign-up, play on PC & mobile. ${cleanText(game.description)}`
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

  const more = await getMoreLikeThis({ id: game.id, categoryId: game.categoryId }, 16);

  const url = `${SITE}/game/${game.slug}`;
  const categoryUrl = `/category/${game.category.slug}`;

  const totalRealVotes = game.likeCount + game.dislikeCount;
  const realRatingValue =
    totalRealVotes >= 5
      ? Number((1 + 4 * (game.likeCount / totalRealVotes)).toFixed(1))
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
            <li aria-hidden></li>
            <li>
              <Link href={categoryUrl} className="hover:text-arcade">{game.category.name}</Link>
            </li>
            <li aria-hidden></li>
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
            likeCount: game.likeCount,
            dislikeCount: game.dislikeCount,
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
            {game.playCount >= 100 && (
              <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">
                ▶ {game.playCount.toLocaleString()} plays
              </span>
            )}
            {(game.likeCount + game.dislikeCount) >= 5 && (
              <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">
                👍 {game.likeCount.toLocaleString()} · 👎 {game.dislikeCount.toLocaleString()}
              </span>
            )}
          </div>
        </header>

        {game.tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2 text-xs" aria-label="Tags">
            {game.tags.map((t) => (
              <li key={t.id}>
                {getCollection(t.slug) ? (
                  <Link href={`/collection/${t.slug}`} className="rounded-full bg-panel px-3 py-1 font-bold text-arcade ring-1 ring-edge hover:ring-arcade">
                    #{t.name}
                  </Link>
                ) : (
                  <span className="rounded-full bg-panel px-3 py-1 text-mute ring-1 ring-edge">#{t.name}</span>
                )}
              </li>
            ))}
          </ul>
        )}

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

       

        {/* Ad slot: below game info, clear of gameplay area */}
        <div className="mt-6">
          <AdBanner slot="8511867346" format="auto" className="min-h-[90px]" />
        </div>

        {/* Player comments */}
        <GameComments slug={game.slug} />

        {/* Structured summary card for quick scanning */}
        <section className="mt-6 rounded-2xl bg-panel/50 p-5 ring-1 ring-edge">
          <h2 className="mb-3 font-display text-base font-bold text-fg">Game Details</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs uppercase tracking-wider text-mute">Category</dt>
              <dd className="font-semibold text-fg">
                <Link href={categoryUrl} className="hover:text-arcade">{game.category.name}</Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-mute">Platform</dt>
              <dd className="font-semibold text-fg">Desktop &amp; Mobile</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-mute">Plays</dt>
              <dd className="font-semibold text-fg">{game.playCount >= 100 ? formatCount(game.playCount) : "New"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-mute">Rating</dt>
              <dd className="font-semibold text-fg">
                {realRatingValue !== null
                  ? `${realRatingValue} / 5 (${totalRealVotes} votes)`
                  : "Be the first to rate"}
              </dd>
            </div>
          </dl>
        </section>

        {/* Mobile/tablet related games */}
        <div className="mt-8 lg:hidden">
          <MoreLikeThis games={more}  />
        </div>
      </article>

      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-20 space-y-6">
          <MoreLikeThis games={more} />
          <AdBanner slot="3251073812" format="rectangle" className="min-h-[250px]" />
        </div>
      </aside>
    </div>
  );
}
