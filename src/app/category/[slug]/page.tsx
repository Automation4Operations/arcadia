import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryView from "@/components/CategoryView";
import { getAllCategories } from "@/lib/queries";
import { CATEGORY_CONTENT } from "@/lib/categoryContent";

export const revalidate = 21600;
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

// Page titles worded the way players search for these genres.
const SEARCH_TITLES: Record<string, string> = {
  driving: "Driving Games – Free Online Car Driving Games",
  shooting: "Shooting Games – Free Online Shooting & Sniper Games",
  stickman: "Stickman Games – Free Online Stick Figure Games",
  io: ".io Games – Play Free io Games Online",
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await load(slug);
  if (!category) return {};
  const content = CATEGORY_CONTENT[slug];
  const title = SEARCH_TITLES[slug] ?? `${category.name} Games - Play Free Online ${category.name} Games`;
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
  return <CategoryView category={category} page={1} />;
}
