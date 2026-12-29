"use client";

import { useEffect, useState } from "react";
import GameCard from "./GameCard";
import { FAVORITES_EVENT, pullFavorites, readFavorites } from "@/lib/favorites";
import type { RecentGame } from "@/lib/recent";

export default function FavoriteGames() {
  const [games, setGames] = useState<RecentGame[]>([]);

  useEffect(() => {
    const update = () => setGames(readFavorites());
    update();
    window.addEventListener(FAVORITES_EVENT, update);
    void pullFavorites();
    return () => window.removeEventListener(FAVORITES_EVENT, update);
  }, []);

  if (games.length === 0) return null;

  return (
    <section aria-labelledby="favourites" className="mt-8">
      <h2 id="favourites" className="mb-4 font-display text-2xl font-bold text-fg">
        Your favourites
      </h2>
      <ul className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-2">
        {games.map((g) => (
          <li key={g.slug} className="w-40 shrink-0 snap-start sm:w-48">
            <GameCard game={g} />
          </li>
        ))}
      </ul>
    </section>
  );
}
