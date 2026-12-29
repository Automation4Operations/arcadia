/* eslint-disable @typescript-eslint/no-explicit-any */
import { getSupabase } from "./supabase";
import type { GameCardData } from "./queries";
import { HIDDEN_FILTER } from "@/lib/hidden";

export type Collection = {
  slug: string;
  name: string;
  icon: string;
  seoName: string;
  match?: string;
  intro: string;
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "trending-now",
    name: "Trending Now",
    icon: "🔥",
    seoName: "Trending Games",
    intro:
      "The hottest games everyone is playing right now. Updated daily based on play counts and player ratings — jump in before the lobbies fill up.",
  },
  {
    slug: "latest-games",
    name: "Latest Games",
    icon: "✨",
    seoName: "Latest Games",
    intro:
      "Fresh games added this week. Be among the first to try brand-new titles across every genre — racing, shooting, puzzle, .io, and more.",
  },
  {
    slug: "obby-parkour",
    name: "Obby & Parkour",
    icon: "🧗",
    seoName: "Obby & Parkour Games",
    intro:
      "Climb sky towers, dodge moving traps, and race through obstacle courses in your browser with zero downloads.",
  },
  {
    slug: "drift-stunts",
    name: "Drift & Stunts",
    icon: "🏎️",
    seoName: "Drift & Car Stunt Games",
    intro:
      "Launch off mega ramps, drift tight corners, and master high-speed 3D car stunts right in your browser.",
  },
  {
    slug: "horror-escape",
    name: "Horror & Escape",
    icon: "👻",
    seoName: "Horror & Escape Games",
    intro:
      "Solve tense room-escape riddles, outsmart creepy neighbors, and survive haunted challenges in your browser.",
  },
  {
    slug: "unblocked-hits",
    name: "Works on Chromebook",
    icon: "💻",
    seoName: "Browser Games for Chromebook",
    intro:
      "Lightweight, fast-loading HTML5 games that work smoothly on Chromebook, school laptops, and low-end PCs. No Flash, no installs — instant browser play.",
  },
  {
    slug: "sort-puzzle",
    name: "Sort Puzzles",
    icon: "🧪",
    seoName: "Sort Puzzle Games",
    intro:
      "Calm, satisfying puzzles where you sort colors, fish, cakes, cars and liquids into the right place. Each level takes a minute or two, so they are perfect for a short break. All sort games play free in your browser on phone or PC, with no download.",
  },
  {
    slug: "3d",
    name: "3D Games",
    icon: "🧊",
    seoName: "3D Games",
    intro:
      "Jump into fully three-dimensional worlds right in your browser. This collection covers first-person shooters, open-world driving, parkour runners and physics sandboxes, all built with WebGL, so they start instantly on PC and most modern phones with no download.",
  },
  {
    slug: "2-player",
    name: "2 Player",
    icon: "👥",
    seoName: "2 Player Games",
    intro:
      "Grab a friend and share one keyboard or one phone. These 2 player games let you duel, race and team up on the same device, from stickman fights to table tug-of-war. Most also include a single-player mode against the computer.",
  },
  {
    slug: "multiplayer",
    name: "Multiplayer",
    icon: "🌍",
    seoName: "Multiplayer Games",
    intro:
      "Play against real people from around the world. Battle royales, team shooters, .io arenas and online races: pick a game, enter a name and jump into a live match. No account or download required.",
  },
  {
    slug: "zombie",
    name: "Zombie",
    icon: "🧟",
    seoName: "Zombie Games",
    intro:
      "Survive the undead! Shoot, build defenses and escape endless hordes in this zombie collection, from fast arcade shooters and tower defense to tense 3D survival games.",
  },
  {
    slug: "car",
    name: "Car Games",
    icon: "🚗",
    seoName: "Car Games",
    match: "\\m(car|cars|taxi|truck|bus)\\M",
    intro:
      "Drive cars, trucks, buses and taxis through city streets, race tracks and stunt ramps. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "parking",
    name: "Parking Games",
    icon: "🅿️",
    seoName: "Parking Games",
    match: "park(ing)?\\M",
    intro:
      "Steer carefully into tight spaces. Parking games reward slow, precise control. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "bike",
    name: "Bike & Moto Games",
    icon: "🏍️",
    seoName: "Bike & Moto Games",
    match: "\\m(bike|bikes|moto|motorcycle|bmx)",
    intro:
      "Balance, jump and race on motorbikes and bicycles. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "sniper",
    name: "Sniper Games",
    icon: "🎯",
    seoName: "Sniper Games",
    match: "sniper",
    intro:
      "Line up one careful shot. Sniper games test patience and aim. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "merge",
    name: "Merge Games",
    icon: "🧩",
    seoName: "Merge Games",
    match: "\\mmerge",
    intro:
      "Join two matching items to make a better one, then keep building. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "simulator",
    name: "Simulator Games",
    icon: "🛠️",
    seoName: "Simulator Games",
    match: "simulator",
    intro:
      "Run a shop, drive a vehicle or try a job in these browser simulators. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "tycoon",
    name: "Tycoon & Idle Games",
    icon: "🏭",
    seoName: "Tycoon & Idle Games",
    match: "\\m(tycoon|idle|empire)\\M",
    intro:
      "Earn, upgrade and grow your own business one step at a time. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "football",
    name: "Football Games",
    icon: "⚽",
    seoName: "Football Games",
    match: "\\m(football|soccer|penalty)\\M",
    intro:
      "Score goals, take penalties and play quick matches. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "basketball",
    name: "Basketball Games",
    icon: "🏀",
    seoName: "Basketball Games",
    match: "basket",
    intro:
      "Shoot hoops and play fast basketball duels. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "chess",
    name: "Chess Games",
    icon: "♟️",
    seoName: "Chess Games",
    match: "chess",
    intro:
      "Play chess and chess puzzles in your browser. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "runner",
    name: "Running Games",
    icon: "🏃",
    seoName: "Running Games",
    match: "\\m(run|runner|running|dash)\\M",
    intro:
      "Run, jump and dodge as far as you can. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "craft",
    name: "Craft & Block Games",
    icon: "⛏️",
    seoName: "Craft & Block Games",
    match: "craft|\\mblock",
    intro:
      "Mine, build and explore blocky worlds. Every game here is free and runs in your browser on phone or PC, with no download.",
  },
  {
    slug: "pool",
    name: "Pool & Billiards",
    icon: "🎱",
    seoName: "Pool Games",
    match: "\\m(pool|billiard|billiards)\\M",
    intro:
      "Line up the shot and clear the table. Play 9 ball and 8 ball pool and billiards in your browser on phone or PC, free and with no download.",
  },
  {
    slug: "snow",
    name: "Snow Games",
    icon: "❄️",
    seoName: "Snow Games",
    match: "\\msnow|\\m(ski|sled)\\M",
    intro:
      "Sled, ski and battle in the snow. Endless downhill runs and winter arenas that play free in your browser on phone or PC, with no download.",
  },
];

export function getCollection(slug: string): Collection | null {
  return COLLECTIONS.find((c) => c.slug === slug) ?? null;
}

const COLUMNS =
  "id,slug,title,description,thumbnail_url,iframe_url,play_count,rating_avg,is_featured,category:categories(name,slug)";

function toCard(r: any): GameCardData {
  const cat = Array.isArray(r.category) ? r.category[0] : r.category;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description ?? "",
    thumbnailUrl: r.thumbnail_url,
    iframeUrl: r.iframe_url ?? "",
    playCount: r.play_count ?? 0,
    ratingAvg: r.rating_avg ?? 0,
    isFeatured: Boolean(r.is_featured),
    category: { name: cat?.name ?? "", slug: cat?.slug ?? "" },
  };
}

/** All published games in a collection, most played first — with fallbacks for new collections */
export async function getCollectionGames(tagSlug: string): Promise<GameCardData[]> {
  const db = getSupabase();
  try {
    // Try tag-based query first
    const { data: tag } = await db.from("tags").select("id").eq("slug", tagSlug).maybeSingle();

    if (tag) {
      const { data: links } = await db.from("game_tags").select("game_id").eq("tag_id", (tag as any).id);
      const ids = (links ?? []).map((l: any) => l.game_id);
      if (ids.length > 0) {
        const { data: rows } = await db
          .from("games")
          .select(COLUMNS)
          .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
          .in("id", ids)
          .order("play_count", { ascending: false })
          .limit(200);
        if ((rows ?? []).length > 0) return (rows ?? []).map(toCard);
      }
    }

    // Fallback queries for new collections without DB tags
    if (tagSlug === "trending-now") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .eq("is_featured", true)
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "latest-games") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .order("created_at", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "live-multiplayer" || tagSlug === "multiplayer") {
      const { data: cats } = await db.from("categories").select("id").in("slug", ["io", "multiplayer"]);
      const catIds = (cats ?? []).map((c: any) => c.id);
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .or(
          catIds.length > 0
            ? `category_id.in.(${catIds.join(",")}),title.ilike.%multiplayer%,title.ilike.%.io%`
            : "title.ilike.%multiplayer%,title.ilike.%.io%"
        )
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "obby-parkour") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .or("title.ilike.%obby%,title.ilike.%parkour%,title.ilike.%climb%,description.ilike.%obby%,description.ilike.%parkour%")
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "drift-stunts") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .or("title.ilike.%drift%,title.ilike.%stunt%,title.ilike.%ramp%,title.ilike.%rally%,description.ilike.%drift%")
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "horror-escape") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .or("title.ilike.%horror%,title.ilike.%escape%,title.ilike.%icescream%,description.ilike.%horror%,description.ilike.%escape%")
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "2-player") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .or("title.ilike.%2 player%,title.ilike.%duel%,title.ilike.%chess%,description.ilike.%2 player%,description.ilike.%two player%")
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    if (tagSlug === "unblocked-hits") {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .order("play_count", { ascending: false })
        .limit(100);
      return (rows ?? []).map(toCard);
    }

    // Keyword collections: match whole words in the title
    const match = getCollection(tagSlug)?.match;
    if (match) {
      const { data: rows } = await db
        .from("games")
        .select(COLUMNS)
        .eq("is_published", true).not("slug", "in", HIDDEN_FILTER)
        .filter("title", "imatch", match)
        .order("is_featured", { ascending: false })
        .order("play_count", { ascending: false })
        .limit(200);
      return (rows ?? []).map(toCard);
    }

    return [];
  } catch {
    return [];
  }
}
