import { getSupabase } from "@/lib/supabase";
import { COLLECTIONS } from "@/lib/collections";
import { GUIDES } from "@/lib/guidesData";
import { CATEGORY_PAGE_SIZE } from "@/components/CategoryView";
import { HIDDEN_FILTER } from "@/lib/hidden";

export const dynamic = "force-dynamic";

const BASE = "https://arcadiagames.app";

export async function GET() {
  const db = getSupabase();
  // The database returns at most 1,000 rows per request, so read in batches.
  const allGames = async () => {
    const query = db
      .from("games")
      .select("slug, updated_at, category:categories(slug)")
      .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
      .order("play_count", { ascending: false })
      .order("slug");
    let { data } = await query.range(0, 999);
    const rows = data ?? [];
    while (data?.length === 1000) {
      ({ data } = await query.range(rows.length, rows.length + 999));
      rows.push(...(data ?? []));
    }
    return rows;
  };
  const [games, { data: cats }] = await Promise.all([allGames(), db.from("categories").select("slug")]);

  const perCategory: Record<string, number> = {};
  for (const g of games) {
    const c = Array.isArray(g.category) ? g.category[0] : g.category;
    if (c) perCategory[c.slug] = (perCategory[c.slug] ?? 0) + 1;
  }
  const numbered = Object.entries(perCategory).flatMap(([slug, n]) =>
    Array.from({ length: Math.ceil(n / CATEGORY_PAGE_SIZE) - 1 }, (_, i) =>
      `<url><loc>${BASE}/category/${slug}/page/${i + 2}</loc></url>`,
    ),
  );

  const urls = [
    `<url><loc>${BASE}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${BASE}/games</loc><changefreq>daily</changefreq><priority>0.9</priority></url>`,
    `<url><loc>${BASE}/guides</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
    `<url><loc>${BASE}/scores</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    `<url><loc>${BASE}/reviews</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    `<url><loc>${BASE}/help</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>`,
    `<url><loc>${BASE}/about</loc><changefreq>monthly</changefreq><priority>0.3</priority></url>`,
    `<url><loc>${BASE}/privacy</loc><changefreq>monthly</changefreq><priority>0.4</priority></url>`,
    `<url><loc>${BASE}/terms</loc><changefreq>monthly</changefreq><priority>0.4</priority></url>`,
    ...(cats ?? []).map(
      (c) =>
        `<url><loc>${BASE}/category/${c.slug}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    ),
    ...numbered,
    ...COLLECTIONS.map(
      (c) =>
        `<url><loc>${BASE}/collection/${c.slug}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`,
    ),
    ...GUIDES.map(
      (g) =>
        `<url><loc>${BASE}/guides/${g.slug}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
    ),
    ...games.map(
      (g) =>
        `<url><loc>${BASE}/game/${g.slug}</loc><lastmod>${new Date(g.updated_at).toISOString()}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
    ),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=3600",
    },
  });
}
