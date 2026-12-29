import { NextResponse } from "next/server";
import { searchGames } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 40);
  if (q.length < 2) return NextResponse.json({ games: [] });

  const games = await searchGames({ q, take: 6 }).catch(() => []);
  return NextResponse.json(
    { games: games.map((g) => ({ slug: g.slug, title: g.title, thumbnailUrl: g.thumbnailUrl })) },
    { headers: { "Cache-Control": "public, max-age=120" } },
  );
}
