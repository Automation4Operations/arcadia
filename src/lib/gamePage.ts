/* eslint-disable @typescript-eslint/no-explicit-any */
import { unstable_cache } from "next/cache";
import { getSupabase } from "./supabase";

export type MoreGame = {
  id: string;
  slug: string;
  title: string;
  thumbnailUrl: string;
  playCount: number;
  likeCount: number;
  category: { name: string; slug: string };
};

const MORE_COLUMNS = "id,slug,title,thumbnail_url,play_count,like_count,category:categories(name,slug)";

function toMore(r: any): MoreGame {
  const cat = Array.isArray(r.category) ? r.category[0] : r.category;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    thumbnailUrl: r.thumbnail_url,
    playCount: r.play_count ?? 0,
    likeCount: r.like_count ?? 0,
    category: { name: cat?.name ?? "", slug: cat?.slug ?? "" },
  };
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Like + dislike numbers for one game */
export async function getGameVotes(slug: string): Promise<{ likeCount: number; dislikeCount: number }> {
  try {
    const { data } = await getSupabase()
      .from("games")
      .select("like_count,dislike_count")
      .eq("slug", slug)
      .maybeSingle();
    const r: any = data;
    return { likeCount: r?.like_count ?? 0, dislikeCount: r?.dislike_count ?? 0 };
  } catch {
    return { likeCount: 0, dislikeCount: 0 };
  }
}

const getCategoryPool = unstable_cache(
  async (categoryId: string): Promise<MoreGame[]> => {
    const { data } = await getSupabase()
      .from("games")
      .select(MORE_COLUMNS)
      .eq("is_published", true)
      .eq("category_id", categoryId)
      .order("play_count", { ascending: false })
      .limit(41);
    return (data ?? []).map(toMore);
  },
  ["category-game-pool"],
  { revalidate: 3600 },
);

const getPopularPool = unstable_cache(
  async (): Promise<MoreGame[]> => {
    const { data } = await getSupabase()
      .from("games")
      .select(MORE_COLUMNS)
      .eq("is_published", true)
      .order("play_count", { ascending: false })
      .limit(40);
    return (data ?? []).map(toMore);
  },
  ["popular-game-pool"],
  { revalidate: 3600 },
);

/** Similar games: same category first (mixed order), then popular games to fill */
export async function getMoreLikeThis(
  game: { id: string; categoryId: string },
  take = 16,
): Promise<MoreGame[]> {
  try {
    const samePool = (await getCategoryPool(game.categoryId)).filter((g) => g.id !== game.id);
    let picks = shuffle(samePool).slice(0, take);

    if (picks.length < take) {
      const popularPool = (await getPopularPool()).filter(
        (g) => g.id !== game.id && !picks.some((p) => p.id === g.id),
      );
      picks = picks.concat(popularPool.slice(0, take - picks.length));
    }
    return picks;
  } catch {
    return [];
  }
}
