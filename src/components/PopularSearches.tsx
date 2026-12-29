import Link from "next/link";

const SEARCHES = [
  { slug: "car", label: "🚗 Car Games" },
  { slug: "parking", label: "🅿️ Parking Games" },
  { slug: "bike", label: "🏍️ Bike & Moto Games" },
  { slug: "sniper", label: "🎯 Sniper Games" },
  { slug: "merge", label: "🧩 Merge Games" },
  { slug: "simulator", label: "🛠️ Simulator Games" },
  { slug: "tycoon", label: "🏭 Tycoon & Idle Games" },
  { slug: "football", label: "⚽ Football Games" },
  { slug: "basketball", label: "🏀 Basketball Games" },
  { slug: "chess", label: "♟️ Chess Games" },
  { slug: "runner", label: "🏃 Running Games" },
  { slug: "craft", label: "⛏️ Craft & Block Games" },
  { slug: "sort-puzzle", label: "🧪 Sort Puzzles" },
  { slug: "3d", label: "🧊 3D Games" },
  { slug: "2-player", label: "👥 2 Player Games" },
  { slug: "unblocked-hits", label: "💻 Chromebook Games" },
];

/** Keyword shortcuts: one tap to the games people search for most. */
export default function PopularSearches() {
  return (
    <nav aria-label="Popular searches" className="no-scrollbar flex gap-2 overflow-x-auto py-1">
      {SEARCHES.map((s) => (
        <Link
          key={s.slug}
          href={`/collection/${s.slug}`}
          prefetch={false}
          className="shrink-0 rounded-full bg-panel px-3.5 py-1.5 text-xs font-bold text-fg ring-1 ring-edge transition hover:bg-arcade hover:text-ink hover:ring-arcade"
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
