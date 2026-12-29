import Link from "next/link";
import GameGrid from "@/components/GameGrid";
import AdBanner from "@/components/AdBanner";
import { searchGames, type CategoryItem } from "@/lib/queries";
import { CATEGORY_CONTENT } from "@/lib/categoryContent";

export const CATEGORY_PAGE_SIZE = 48;

export default async function CategoryView({ category, page }: { category: CategoryItem; page: number }) {
  const content = CATEGORY_CONTENT[category.slug];
  const all = await searchGames({ category: category.slug, take: 1000 });
  const pages = Math.max(1, Math.ceil(all.length / CATEGORY_PAGE_SIZE));
  const games = all.slice((page - 1) * CATEGORY_PAGE_SIZE, page * CATEGORY_PAGE_SIZE);
  const hrefFor = (n: number) => (n === 1 ? `/category/${category.slug}` : `/category/${category.slug}/page/${n}`);

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6">
      <header className="fade-up mt-8 rounded-3xl bg-panel/60 p-6 ring-1 ring-edge">
        <h1 className="font-display text-3xl font-black text-fg sm:text-4xl">
          Play Free {category.name} Games Online{page > 1 ? ` – Page ${page}` : ""}
        </h1>
        <p className="mt-2 max-w-5xl text-sm leading-relaxed text-mute">
          {page === 1 && content
            ? `${content.intro} ${content.about[0] ?? ""}`
            : `More free ${category.name.toLowerCase()} games you can play in your browser.`}{" "}
          {all.length} games, no downloads.
        </p>
      </header>
      <GameGrid title={`All ${category.name} Games`} games={games} leadFeatured={false} priorityFirst />
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex flex-wrap justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={hrefFor(n)}
              prefetch={false}
              aria-current={n === page ? "page" : undefined}
              className={
                "rounded-xl px-4 py-2 text-sm font-extrabold ring-1 transition " +
                (n === page ? "bg-arcade text-ink ring-arcade" : "bg-panel text-fg ring-edge hover:ring-arcade")
              }
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
      <AdBanner format="auto" className="my-8" />
    </div>
  );
}
