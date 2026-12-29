import { supabase } from "@/lib/supabaseClient";
import type { RecentGame } from "@/lib/recent";

const KEY = "arcadia:favorites";
export const FAVORITES_EVENT = "arcadia:favorites-updated";

export function readFavorites(): RecentGame[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(list: RecentGame[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 60)));
    window.dispatchEvent(new Event(FAVORITES_EVENT));
  } catch {}
}

/** Adds or removes a favourite. Returns true when the game is now saved. */
export function toggleFavorite(game: RecentGame): boolean {
  const list = readFavorites();
  const saved = !list.some((g) => g.slug === game.slug);
  write(saved ? [game, ...list] : list.filter((g) => g.slug !== game.slug));
  void (async () => {
    const { data } = await supabase.auth.getUser();
    if (!data?.user) return;
    const { data: row } = await supabase.from("games").select("id").eq("slug", game.slug).maybeSingle();
    if (!row) return;
    if (saved) await supabase.from("favorites").upsert({ user_id: data.user.id, game_id: row.id });
    else await supabase.from("favorites").delete().eq("user_id", data.user.id).eq("game_id", row.id);
  })();
  return saved;
}

/** Brings favourites saved on other devices into this browser. */
export async function pullFavorites() {
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return;
  const { data: rows } = await supabase
    .from("favorites")
    .select("game:games(slug,title,thumbnail_url)")
    .eq("user_id", data.user.id);
  const local = readFavorites();
  const known = new Set(local.map((g) => g.slug));
  const remote = (rows ?? [])
    .flatMap((r) => r.game ?? [])
    .filter((g) => !known.has(g.slug))
    .map((g) => ({ slug: g.slug, title: g.title, thumbnailUrl: g.thumbnail_url }));
  if (remote.length > 0) write([...local, ...remote]);
}
