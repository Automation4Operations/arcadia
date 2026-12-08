"use client";

import { useState, useMemo, useEffect } from "react";
import GameCard from "@/components/GameCard";
import type { GameCardData } from "@/lib/queries";
import { readRecent } from "@/lib/recent";

type Props = {
  initialGames: GameCardData[];
  categories: { slug: string; name: string }[];
};

type FilterTab = "all" | "played" | "unplayed";
type ModeFilter = "all" | "mobile" | "pc" | "2player" | "multiplayer";
type SortOption = "popular" | "rating" | "title" | "newest";

export default function AllGamesExplorer({ initialGames, categories }: Props) {
  const PAGE_SIZE = 40;
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [selectedMode, setSelectedMode] = useState<ModeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [playedSlugs, setPlayedSlugs] = useState<Set<string>>(new Set());

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeTab, selectedCat, selectedMode, sortBy, searchQuery]);

  useEffect(() => {
    try {
      const recent = readRecent();
      setPlayedSlugs(new Set(recent.map((g) => g.slug)));
    } catch {}
  }, []);

  const filteredGames = useMemo(() => {
    return initialGames.filter((g) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = g.title.toLowerCase().includes(q);
        const matchesCat = g.category.name.toLowerCase().includes(q);
        if (!matchesTitle && !matchesCat) return false;
      }
      // Category filter
      if (selectedCat !== "all" && g.category.slug !== selectedCat) {
        return false;
      }
      // Device / Mode filter
      if (selectedMode !== "all") {
        const text = `${g.title} ${g.description ?? ""}`.toLowerCase();
        if (selectedMode === "mobile" && !/(tap|touch|swipe|mobile|puzzle|sort|click)/i.test(text)) {
          return false;
        }
        if (selectedMode === "pc" && !/(wasd|arrow|keyboard|mouse|click|space)/i.test(text)) {
          return false;
        }
        if (selectedMode === "2player" && !/(2 player|two player|duel|1v1|chess)/i.test(text)) {
          return false;
        }
        if (selectedMode === "multiplayer" && g.category.slug !== "io" && !/(multiplayer|\.io|online|battle royale)/i.test(text)) {
          return false;
        }
      }
      // Played / Unplayed tab
      const isPlayed = playedSlugs.has(g.slug);
      if (activeTab === "played" && !isPlayed) return false;
      if (activeTab === "unplayed" && isPlayed) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === "popular") return b.playCount - a.playCount;
      if (sortBy === "rating") return b.ratingAvg - a.ratingAvg;
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });
  }, [initialGames, searchQuery, selectedCat, selectedMode, activeTab, sortBy, playedSlugs]);

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col gap-4 rounded-2xl bg-panel/70 p-4 ring-1 ring-edge sm:flex-row sm:items-center sm:justify-between">
        {/* Tabs: All / Played / Not Played */}
        <div className="flex rounded-xl bg-ink p-1 ring-1 ring-edge" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeTab === "all" ? "bg-arcade text-ink" : "text-mute hover:text-fg"
            }`}
          >
            All ({initialGames.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "played"}
            onClick={() => setActiveTab("played")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeTab === "played" ? "bg-arcade text-ink" : "text-mute hover:text-fg"
            }`}
          >
            ✓ Played ({playedSlugs.size})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "unplayed"}
            onClick={() => setActiveTab("unplayed")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              activeTab === "unplayed" ? "bg-arcade text-ink" : "text-mute hover:text-fg"
            }`}
          >
            ✨ New to You ({Math.max(0, initialGames.length - playedSlugs.size)})
          </button>
        </div>

        {/* Search input & Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter games..."
            className="rounded-xl bg-ink px-3 py-1.5 text-xs text-fg ring-1 ring-edge placeholder:text-mute focus:outline-none focus:ring-1 focus:ring-arcade w-44"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort games"
            className="rounded-xl bg-ink px-3 py-1.5 text-xs font-bold text-fg ring-1 ring-edge focus:outline-none focus:ring-1 focus:ring-arcade"
          >
            <option value="popular">🔥 Most Played</option>
            <option value="rating">★ Highest Rated</option>
            <option value="title">🔤 Alphabetical (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ring-1 transition cursor-pointer ${
            selectedCat === "all"
              ? "bg-arcade text-ink ring-arcade"
              : "bg-panel text-mute ring-edge hover:text-fg"
          }`}
        >
          All Genres
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setSelectedCat(c.slug)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ring-1 transition cursor-pointer ${
              selectedCat === c.slug
                ? "bg-arcade text-ink ring-arcade"
                : "bg-panel text-mute ring-edge hover:text-fg"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Device & Mode Filter Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            ["all", "All Modes"],
            ["mobile", "📱 Mobile & Touch"],
            ["pc", "⌨️ PC & Keyboard"],
            ["2player", "👥 2-Player"],
            ["multiplayer", "🌐 Multiplayer / .io"],
          ] as [ModeFilter, string][]
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            onClick={() => setSelectedMode(mode)}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ring-1 transition cursor-pointer ${
              selectedMode === mode
                ? "bg-sun text-ink ring-sun"
                : "bg-ink text-mute ring-edge hover:text-fg"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Games Count */}
      <div className="flex items-center justify-between text-xs text-mute">
        <span>Showing {filteredGames.length} games</span>
        {(selectedCat !== "all" || selectedMode !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSelectedCat("all");
              setSelectedMode("all");
            }}
            className="text-arcade hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filteredGames.length === 0 ? (
        <div className="rounded-2xl bg-panel/50 p-12 text-center ring-1 ring-edge">
          <p className="text-3xl">🎮</p>
          <p className="mt-2 text-base font-bold text-fg">No games found</p>
          <p className="mt-1 text-xs text-mute">Try clearing filters or search query.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredGames.slice(0, visibleCount).map((game, i) => (
              <GameCard key={game.id} game={game} priority={i < 8} />
            ))}
          </div>
          {visibleCount < filteredGames.length && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="inline-flex items-center gap-2 rounded-2xl bg-panel px-6 py-3 text-sm font-extrabold text-fg ring-1 ring-edge transition hover:bg-arcade hover:text-ink hover:ring-arcade cursor-pointer"
              >
                <span>Load More Games</span>
                <span className="rounded-full bg-ink/70 px-2.5 py-0.5 text-xs text-mute">
                  {filteredGames.length - visibleCount} left
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
