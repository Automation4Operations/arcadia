import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import CategoryView, { CATEGORY_PAGE_SIZE } from "@/components/CategoryView";
import { getAllCategories, searchGames } from "@/lib/queries";

export const revalidate = 21600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string; page: string }> };

async function load(params: Params["params"]) {
  const { slug, page } = await params;
  const n = /^[0-9]{1,3}$/.test(page) ? Number(page) : 0;
  const category = (await getAllCategories()).find((c) => c.slug === slug);
  if (!category || n < 1) notFound();
  if (n === 1) permanentRedirect(`/category/${slug}`);
  const total = (await searchGames({ category: slug, take: 1000 })).length;
  if (n > Math.ceil(total / CATEGORY_PAGE_SIZE)) notFound();
  return { category, n };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category, n } = await load(params);
  return {
    title: `${category.name} Games – Page ${n}`,
    description: `Page ${n} of free ${category.name.toLowerCase()} games to play online at Arcadia Games.`,
    alternates: { canonical: `/category/${category.slug}/page/${n}` },
  };
}

export default async function CategoryNumberedPage({ params }: Params) {
  const { category, n } = await load(params);
  return <CategoryView category={category} page={n} />;
}
