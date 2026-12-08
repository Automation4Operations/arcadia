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
  const { categories, category } = await load(slug);
  if (!category) notFound();

  const games = await searchGames({ category: category.slug, limit: 120 });
  const custom = CATEGORY_CONTENT[slug];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <header className="mb-6 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
          <h1 className="text-3xl font-black text-amber-400 mb-2">
            {custom?.h1 || `${category.name} Games`}
          </h1>
          <p className="text-slate-300 text-sm max-w-3xl leading-relaxed">
            {custom?.intro || `Explore free online ${category.name.toLowerCase()} games. Play directly in your browser with no downloads.`}
          </p>
        </header>

        <GameGrid games={games} title={`${category.name} Collection`} />

        <div className="mt-8">
          <AdBanner slot="category-bottom" format="horizontal" />
        </div>
      </div>
    </main>
  );
}
