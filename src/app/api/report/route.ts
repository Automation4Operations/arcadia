import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug.trim().slice(0, 200) : "";
  if (!slug) return NextResponse.json({ ok: false }, { status: 400 });

  const db = getSupabase();
  const { data: game } = await db.from("games").select("id").eq("slug", slug).maybeSingle();
  if (!game) return NextResponse.json({ ok: false }, { status: 404 });

  // No .select(): visitors may add a report but cannot read reports back.
  const { error } = await db.from("reports").insert({
    game_id: game.id,
    reason: "BROKEN",
    details: typeof body?.reason === "string" ? body.reason.slice(0, 500) : null,
  });
  return NextResponse.json({ ok: !error }, { status: error ? 500 : 200 });
}
