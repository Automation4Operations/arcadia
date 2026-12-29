import { cache } from "react";
import { getSupabase } from "./supabase";
import { createTtlCache } from "./ttlCache";
import { HIDDEN_FILTER } from "@/lib/hidden";

export type GameCardData = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  thumbnailUrl: string;
  iframeUrl?: string;
  playCount: number;
  ratingAvg: number;
  isFeatured?: boolean;
  category: { name: string; slug: string };
  badge?: "new" | "top";
  is3d?: boolean;
};

export type CategoryItem = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  showInNav?: boolean;
};

const CARD_COLUMNS =
  "id,slug,title,description,thumbnail_url,iframe_url,play_count,rating_avg,is_featured,created_at,category:categories(name,slug),tags:game_tags(tag:tags(slug))";

/* eslint-disable @typescript-eslint/no-explicit-any */
function toCard(r: any): GameCardData {
  const cat = Array.isArray(r.category) ? r.category[0] : r.category;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description ? String(r.description).slice(0, 220) : "",
    thumbnailUrl: r.thumbnail_url,
    iframeUrl: r.iframe_url ?? "",
    playCount: r.play_count,
    ratingAvg: r.rating_avg,
    isFeatured: Boolean(r.is_featured),
    category: { name: cat?.name ?? "", slug: cat?.slug ?? "" },
    // Badges from real data only
    badge: r.created_at && Date.now() - new Date(r.created_at).getTime() < 14 * 24 * 60 * 60 * 1000
      ? "new"
      : undefined,
    is3d: (r.tags ?? []).some((t: any) => (Array.isArray(t.tag) ? t.tag[0]?.slug : t.tag?.slug) === "3d"),
  };
}

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export const getAllCategories = createTtlCache(
  async (): Promise<CategoryItem[]> => {
    const rows = check(
      await getSupabase().from("categories").select("id,slug,name,icon,show_in_nav").order("sort_order"),
    );
    return (rows as any[]).map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      icon: r.icon,
      showInNav: r.show_in_nav !== false,
    }));
  },
  86_400_000,
);

// Only the categories that should appear in menus, chips and homepage rows
export async function getNavCategories(): Promise<CategoryItem[]> {
  return (await getAllCategories()).filter((c) => c.showInNav !== false || c.slug === "clicker");
}

export async function getFeaturedHero() {
  const res = await getSupabase()
    .from("games").select("id,slug,title,description,thumbnail_url,iframe_url,play_count,rating_avg,category:categories(name,slug)").ilike("iframe_url", "%gamemonetize%")
    .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
    .order("is_featured", { ascending: false })
    .order("play_count", { ascending: false })
    .limit(1)
    .maybeSingle();

  const r: any = check(res);
  if (!r) return null;
  const cat = Array.isArray(r.category) ? r.category[0] : r.category;
  return {
    id: r.id as string,
    slug: r.slug as string,
    title: r.title as string,
    description: r.description as string,
    thumbnailUrl: r.thumbnail_url as string,
    iframeUrl: r.iframe_url as string,
    playCount: r.play_count as number,
    ratingAvg: r.rating_avg as number,
    category: { name: cat?.name ?? "", slug: cat?.slug ?? "" },
  };
}

export async function getTrending(take = 15): Promise<GameCardData[]> {
  const rows = check(
    await getSupabase()
      .from("games").select(CARD_COLUMNS)
      .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
      .order("is_featured", { ascending: false })
      .order("play_count", { ascending: false })
      .order("title", { ascending: true })
      .limit(take),
  );
  return rows.map(toCard);
}

export async function getNewReleases(take = 12): Promise<GameCardData[]> {
  const rows = check(
    await getSupabase()
      .from("games").select(CARD_COLUMNS)
      .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(take),
  );
  return rows.map(toCard);
}

export async function getCategorySections(categoryCount = 13, perCategory = 11) {
  const db = getSupabase();
  const categories = await getNavCategories();
  return Promise.all(
    categories.slice(0, categoryCount).map(async (category) => {
      const rows = check(
        await db
          .from("games").select(CARD_COLUMNS)
          .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
          .eq("category_id", category.id)
          .order("play_count", { ascending: false })
          .limit(perCategory),
      );
      return { category, games: rows.map(toCard) };
    }),
  );
}

export const getGameBySlug = cache(async (slug: string) => {
  const res = await getSupabase()
    .from("games").select("*, category:categories(id,slug,name), tags:game_tags(tag:tags(id,slug,name))")
    .eq("slug", slug)
    .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
    .maybeSingle();
  const r: any = check(res);
  if (!r) return null;
  const category = Array.isArray(r.category) ? r.category[0] : r.category;
  const tags = (r.tags ?? []).map((t: any) => (Array.isArray(t.tag) ? t.tag[0] : t.tag)).filter(Boolean);
  return {
    id: r.id as string,
    slug: r.slug as string,
    title: r.title as string,
    description: r.description as string,
    instructions: (r.instructions as string | null) ?? null,
    seoTitle: (r.seo_title as string | null) ?? null,
    developer: (r.developer as string | null) ?? null,
    thumbnailUrl: r.thumbnail_url as string,
    iframeUrl: r.iframe_url as string,
    width: r.width as number,
    height: r.height as number,
    playCount: r.play_count as number,
    ratingAvg: r.rating_avg as number,
    likeCount: Number(r.like_count ?? 0),
    dislikeCount: Number(r.dislike_count ?? 0),
    categoryId: r.category_id as string,
    category: category as { id: string; slug: string; name: string },
    tags: tags as { id: string; slug: string; name: string }[],
  };
});

export async function getRecommended(
  game: { id: string; categoryId: string; tagIds: string[] },
  take = 12,
): Promise<GameCardData[]> {
  const db = getSupabase();
  const sameCategory = check(
    await db
      .from("games").select(CARD_COLUMNS)
      .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
      .eq("category_id", game.categoryId)
      .neq("id", game.id)
      .order("play_count", { ascending: false })
      .limit(take),
  ).map(toCard);
  return sameCategory;
}

export async function searchGames({
  q,
  category,
  tags = [],
  take = 250,
}: {
  q?: string;
  category?: string;
  tags?: string[];
  take?: number;
}): Promise<GameCardData[]> {
  const db = getSupabase();

  let allowedIds: string[] | null = null;
  if (tags.length > 0) {
    const tagRows = check(await db.from("tags").select("id,slug").in("slug", tags));
    if (tagRows.length < tags.length) return [];
    for (const t of tagRows as any[]) {
      const links = check(await db.from("game_tags").select("game_id").eq("tag_id", t.id));
      const ids = new Set(links.map((l: any) => l.game_id as string));
      allowedIds = allowedIds ? allowedIds.filter((id) => ids.has(id)) : [...ids];
    }
    if (!allowedIds || allowedIds.length === 0) return [];
  }

  let query = db.from("games").select(CARD_COLUMNS).eq("is_published", true).not("slug", "in", HIDDEN_FILTER);

  if (category) {
    const cat = check(await db.from("categories").select("id").eq("slug", category).maybeSingle()) as any;
    if (!cat) return [];
    query = query.eq("category_id", cat.id);
  }
  if (allowedIds) query = query.in("id", allowedIds);

  const keyword = q?.trim().replace(/[%_,()\\]/g, " ");
  if (keyword) query = query.ilike("title", "%" + keyword + "%");

  // The database returns at most 1,000 rows per request, so read in batches.
  const ordered = query.order("play_count", { ascending: false }).order("slug");
  const rows: any[] = [];
  for (let from = 0; from < take; from += 1000) {
    const batch = check(await ordered.range(from, Math.min(from + 1000, take) - 1)) as any[];
    rows.push(...batch);
    if (batch.length < 1000) break;
  }

  // Few title matches? Add games whose description mentions the words.
  if (keyword && rows.length < Math.min(take, 12) && !category && !allowedIds) {
    const more = check(
      await db
        .from("games").select(CARD_COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .ilike("description", "%" + keyword + "%")
        .order("play_count", { ascending: false })
        .limit(take),
    ) as any[];
    const seen = new Set(rows.map((r) => r.id));
    rows.push(...more.filter((r) => !seen.has(r.id)).slice(0, take - rows.length));
  }
  return rows.map(toCard);
}

export async function getPopularTags(take = 24) {
  const rows = check(await getSupabase().from("tags").select("slug,name").order("name").limit(take));
  return rows as { slug: string; name: string }[];
}
export async function getHeroSlides(take = 5): Promise<GameCardData[]> {
  const rows = check(
    await getSupabase()
      .from("games").select(CARD_COLUMNS)
      .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
      .order("is_featured", { ascending: false })
      .order("play_count", { ascending: false })
      .limit(take),
  );
  return rows.map(toCard);
}
