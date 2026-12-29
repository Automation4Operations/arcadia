import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug.trim() : "";

  if (!/^[a-z0-9-]{1,200}$/.test(slug)) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const cookie = `ap_${slug}`;
  if ((req.headers.get("cookie") ?? "").includes(`${cookie}=1`)) {
    return NextResponse.json({ ok: true, counted: false });
  }

  await getSupabase().rpc("increment_play_count", { game_slug: slug });

  const res = NextResponse.json({ ok: true, counted: true });
  res.cookies.set(cookie, "1", { maxAge: 3600, sameSite: "lax", secure: true, path: "/api/play" });
  return res;
}
