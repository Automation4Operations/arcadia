import { getSupabase } from "./supabase";
import { createTtlCache } from "./ttlCache";
import { HIDDEN_FILTER } from "@/lib/hidden";

/** Exact number of published games (cached 24h in isolate memory). */
export const getPublishedGameCount = createTtlCache(
  async (): Promise<number> => {
    try {
      const { count } = await getSupabase()
        .from("games")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER);
      return count ?? 0;
    } catch {
      return 0;
    }
  },
  86_400_000,
  { shouldCache: (count) => count > 0 },
);

/** Honest rounded label for Google text: 663 -> "650+". Returns "" if too small. */
export function roundedGameLabel(total: number): string {
  if (total < 50) return "";
  return `${Math.floor(total / 50) * 50}+`;
}
