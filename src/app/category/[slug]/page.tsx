import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GameGrid from "@/components/GameGrid";
import AdBanner from "@/components/AdBanner";
import { getAllCategories, searchGames } from "@/lib/queries";
import { CATEGORY_CONTENT } from "@/lib/categoryContent";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return [
    "shooting", "driving", "action", "stickman", "io", "puzzle",
    "arcade", "adventure", "simulation", "sports", "board", "clicker",
  ].map((slug) => ({ slug }));
}

type Params = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const categories = await getAllCategories();
  const category = categories.find((c) => c.slug === slug);
  return { categories, category };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await load(slug);
  if (!category) return {};
  const content = CATEGORY_CONTENT[slug];
  const title = `${category.name} Games - Play Free Online ${category.name} Games`;
  const description =
    content?.metaDescription ??
    `Play the best free ${category.name.toLowerCase()} games online at Arcadia Games. No downloads, no sign-up. Instant play on PC, mobile and tablet.`;
  return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, url: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { slug } = await params;
  const { category } = await load(slug);
  if (!category) notFound();

  const content = CATEGORY_CONTENT[slug];
  const games = await searchGames({ category: slug, take: 250 });

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6">
      <header className="fade-up mt-8 rounded-3xl bg-panel/60 p-6 ring-1 ring-edge">
        <h1 className="font-display text-3xl font-black text-fg sm:text-4xl">
          Play Free {category.name} Games Online
        </h1>
        <p className="mt-2 max-w-5xl text-sm leading-relaxed text-mute">
          {content
            ? `${content.intro} ${content.about[0] ?? ""}`
            : `Play free ${category.name.toLowerCase()} games online at Arcadia Games.`}{" "}
          Choose from {games.length} curated HTML5 &amp; WebGL games with zero downloads and instant browser play.
        </p>
      </header>
      <GameGrid title={`All ${category.name} Games`} games={games} leadFeatured={false} priorityFirst pageSize={24} />
      <AdBanner format="auto" className="my-8" />
    </div>
  );
}
