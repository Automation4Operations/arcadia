"use client";

import { useState } from "react";
import Link from "next/link";
import GameCard from "./GameCard";
import type { GameCardData } from "@/lib/queries";

type Props = {
  title: string;
  subtitle?: string;
  games: GameCardData[];
  href?: string;
  icon?: string | null;
  leadFeatured?: boolean;
  priorityFirst?: boolean;
  badge?: "hot" | "new";
  moreLabel?: string;
  bento?: boolean;
  pageSize?: number;
};

export default function GameGrid({
  title,
  subtitle,
  games,
  href,
  icon,
  leadFeatured = true,
  priorityFirst = false,
  badge,
  moreLabel,
  bento = false,
  pageSize,
}: Props) {
  const [visibleCount, setVisibleCount] = useState(pageSize ?? games.length);

  if (games.length === 0) return null;

  // Bento: 1 wide hero card + 6 normal cards fills 2/3/4-column grids with no gaps
  const useBento = bento && games.length >= 7;
  const shown = useBento ? games.slice(0, 7) : pageSize ? games.slice(0, visibleCount) : games;
  const remaining = !useBento && pageSize ? Math.max(0, games.length - shown.length) : 0;

  return (
    <section aria-labelledby={"grid-" + title} className="fade-up mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-edge/60 pb-2.5">
        <div className="flex items-center gap-2.5">
          {icon ? (
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-panel text-lg ring-1 ring-edge"
              aria-hidden
            >
              {icon}
            </span>
          ) : null}
          <div>
            <div className="flex items-center gap-2">
              <h2
                id={"grid-" + title}
                className="font-display text-xl font-extrabold tracking-tight text-fg sm:text-2xl"
              >
                {title}
              </h2>
            </div>
            {subtitle && <p className="text-xs text-mute mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {href ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1 rounded-xl bg-panel px-3.5 py-1.5 text-xs font-bold text-arcade-soft ring-1 ring-edge transition hover:bg-arcade hover:text-ink"
          >
            <span>{moreLabel ?? "Explore All"}</span>
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>

      <div className="grid grid-flow-dense grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {shown.map((game, i) => (
          <GameCard
            key={game.id}
            game={game}
            featured={!useBento && leadFeatured && i === 0}
            hero={useBento && i === 0}
            priority={priorityFirst && i < 4}
            badge={badge === "hot" ? (i < 5 ? "hot" : undefined) : badge}
          />
        ))}
      </div>

      {remaining > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + (pageSize ?? 24))}
            className="inline-flex items-center gap-2 rounded-2xl bg-panel px-6 py-3 text-sm font-extrabold text-fg ring-1 ring-edge transition hover:bg-arcade hover:text-ink hover:ring-arcade cursor-pointer"
          >
            <span>Load More Games</span>
            <span className="rounded-full bg-ink/70 px-2.5 py-0.5 text-xs text-mute">
              {remaining} left
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
