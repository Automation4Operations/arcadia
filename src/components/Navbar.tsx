"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, FormEvent, Suspense } from "react";
import VaultDrawer from "./VaultDrawer";
import { readRecent } from "@/lib/recent";
import ArcadiaLogo from "./ArcadiaLogo";
import { useAuth } from "@/context/AuthContext";
import { levelInfo, loadProgress } from "@/lib/progress";

export type CategoryItem = {
  id?: string | number;
  name: string;
  slug: string;
  icon?: string | null;
};

type NavbarProps = {
  categories?: CategoryItem[];
};

type Suggestion = { slug: string; title: string; thumbnailUrl: string };

const COLLECTIONS = [
  { slug: "trending-now", name: "Trending Now", icon: "🔥" },
  { slug: "latest-games", name: "Latest Games", icon: "✨" },
  { slug: "obby-parkour", name: "Obby & Parkour", icon: "🧗" },
  { slug: "drift-stunts", name: "Drift & Stunts", icon: "🏎️" },
  { slug: "horror-escape", name: "Horror & Escape", icon: "👻" },
  { slug: "unblocked-hits", name: "Works on Chromebook", icon: "💻" },
  { slug: "sort-puzzle", name: "Sort Puzzles", icon: "🧪" },
  { slug: "3d", name: "3D Games", icon: "🧊" },
  { slug: "2-player", name: "2 Player", icon: "👥" },
  { slug: "multiplayer", name: "Multiplayer", icon: "🌍" },
  { slug: "zombie", name: "Zombie", icon: "🧟" },
  { slug: "car", name: "Car Games", icon: "🚗" },
  { slug: "parking", name: "Parking Games", icon: "🅿️" },
  { slug: "bike", name: "Bike & Moto Games", icon: "🏍️" },
  { slug: "sniper", name: "Sniper Games", icon: "🎯" },
  { slug: "merge", name: "Merge Games", icon: "🧩" },
  { slug: "simulator", name: "Simulator Games", icon: "🛠️" },
  { slug: "tycoon", name: "Tycoon & Idle Games", icon: "🏭" },
  { slug: "football", name: "Football Games", icon: "⚽" },
  { slug: "basketball", name: "Basketball Games", icon: "🏀" },
  { slug: "chess", name: "Chess Games", icon: "♟️" },
  { slug: "runner", name: "Running Games", icon: "🏃" },
  { slug: "craft", name: "Craft & Block Games", icon: "⛏️" },
];

function NavbarInner({ categories = [] }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const activeTag = pathname.startsWith("/collection/") ? pathname.split("/")[2] || "" : "";
  const activeCat = pathname.startsWith("/category/") ? pathname.split("/")[2] || "" : "";

  const [q, setQ] = useState("");
  const [vaultOpen, setVaultOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const [recentCount, setRecentCount] = useState(0);
  const { user, openAuthModal } = useAuth();
  const [playerLevel, setPlayerLevel] = useState(1);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("arcadia:theme");
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem("arcadia:theme", next);
    } catch {}
    document.documentElement.setAttribute("data-theme", next);
  };

  useEffect(() => {
    const update = () => {
      const p = loadProgress();
      setPlayerLevel(levelInfo(p.xp).level);
    };
    update();
    window.addEventListener("arcadia:progress-updated", update);
    return () => window.removeEventListener("arcadia:progress-updated", update);
  }, []);

  const desktopSearchRef = useRef<HTMLInputElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const scrollPills = (dir: 1 | -1) => {
    pillRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  // Show or hide the edge fades and arrows depending on how far the pills are scrolled
  useEffect(() => {
    const el = pillRef.current;
    if (!el) return;
    const update = () => {
      setCanLeft(el.scrollLeft > 4);
      setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [categories.length]);

  // Press "/" to jump straight to the search box (not while typing somewhere else)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      e.preventDefault();
      const desktop = desktopSearchRef.current;
      if (desktop && desktop.offsetParent !== null) desktop.focus();
      else window.dispatchEvent(new Event("arcadia:open-search"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // How many games this device has played (for the badge)
  useEffect(() => {
    const update = () => setRecentCount(readRecent().length);
    update();
    window.addEventListener("arcadia:recent-updated", update);
    return () => window.removeEventListener("arcadia:recent-updated", update);
  }, []);

  // Listen to the bottom navigation bar (phones)
  useEffect(() => {
    const openMenu = () => setSidebarOpen(true);
    const openSearch = () => {
      setSidebarOpen(true);
      setTimeout(() => mobileSearchRef.current?.focus(), 80);
    };
    const openVault = () => setVaultOpen(true);
    window.addEventListener("arcadia:open-menu", openMenu);
    window.addEventListener("arcadia:open-search", openSearch);
    window.addEventListener("arcadia:open-vault", openVault);
    return () => {
      window.removeEventListener("arcadia:open-menu", openMenu);
      window.removeEventListener("arcadia:open-search", openSearch);
      window.removeEventListener("arcadia:open-vault", openVault);
    };
  }, []);

  // Esc closes the sidebar, and the page behind it stops scrolling
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sidebarOpen]);

  // Search suggestions (waits until the player stops typing for a moment)
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch("/api/suggest?q=" + encodeURIComponent(term))
        .then((r) => r.json())
        .then((d) => setSuggestions(Array.isArray(d?.games) ? d.games : []))
        .catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [q]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    if (trimmed) {
      router.push("/search?q=" + encodeURIComponent(trimmed));
      setSidebarOpen(false);
      setShowSuggest(false);
    }
  };

  const openGame = (slug: string) => {
    setShowSuggest(false);
    setSidebarOpen(false);
    setQ("");
    router.push(`/game/${slug}`);
  };

  const close = () => setSidebarOpen(false);

  const pillClass = (active: boolean) =>
    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold whitespace-nowrap ring-1 transition-all " +
    (active
      ? "bg-arcade text-ink ring-arcade"
      : "bg-panel/70 text-mute ring-edge hover:text-fg hover:ring-arcade/60");

  const itemClass = (active: boolean) =>
    "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all " +
    (active
      ? "bg-arcade text-ink ring-1 ring-arcade"
      : "bg-ink/50 text-mute hover:bg-ink hover:text-fg hover:ring-1 hover:ring-arcade/50");

  const suggestBox =
    showSuggest && suggestions.length > 0 ? (
      <ul className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-panel shadow-2xl ring-1 ring-edge">
        {suggestions.map((s) => (
          <li key={s.slug}>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => openGame(s.slug)}
              className="flex w-full items-center gap-3 px-3 py-2 text-left text-xs font-semibold text-fg transition hover:bg-ink cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.thumbnailUrl} alt={s.title} className="h-9 w-12 shrink-0 rounded-md object-cover ring-1 ring-edge" />
              <span className="truncate">{s.title}</span>
            </button>
          </li>
        ))}
        <li>
          <button
            type="submit"
            onMouseDown={(e) => e.preventDefault()}
            className="w-full border-t border-edge px-3 py-2 text-left text-[11px] font-bold text-arcade hover:bg-ink cursor-pointer"
          >
            See all results for &quot;{q.trim()}&quot; →
          </button>
        </li>
      </ul>
    ) : null;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-ink/70 backdrop-blur-xl backdrop-saturate-150 shadow-lg shadow-black/30">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Left: Category menu button + brand logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="group flex items-center gap-2 rounded-xl bg-panel px-3.5 py-2 text-xs font-extrabold text-fg ring-1 ring-edge transition-all duration-200 hover:bg-arcade hover:text-ink hover:ring-arcade hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Open categories menu"
            >
              <span className="text-base leading-none">☰</span>
              <span className="hidden sm:inline">Categories</span>
            </button>

            <Link href="/" className="group flex items-center gap-2.5 shrink-0" aria-label="Arcadia Games home">
              <ArcadiaLogo className="h-10 w-10 transition-transform duration-300 group-hover:scale-110" />
              <div>
                <span className="font-display text-lg sm:text-xl font-black tracking-wider text-neon">
                  ARCADIA
                </span>
                <span className="block text-[9px] font-extrabold tracking-widest text-arcade uppercase">
                  Free Online Games
                </span>
              </div>
            </Link>
          </div>

          {/* Center: search bar with suggestions (computers and tablets) */}
          <form onSubmit={onSearch} className="hidden md:flex flex-1 min-w-[200px] max-w-xl mx-2 xl:mx-4" role="search">
            <div className="relative flex w-full items-center">
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setShowSuggest(true);
                }}
                onFocus={() => setShowSuggest(true)}
                ref={desktopSearchRef}
                onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
                placeholder="Search games...  (press /)"
                aria-label="Search games"
                autoComplete="off"
                className="w-full rounded-full bg-panel/90 py-2 pl-4 pr-14 text-xs font-semibold text-fg placeholder:text-mute ring-1 ring-edge transition-all focus:outline-none focus:ring-2 focus:ring-arcade"
              />
              <button
                type="submit"
                className="absolute right-1.5 rounded-full bg-arcade px-3 py-1 text-[10px] font-extrabold text-ink transition hover:brightness-110 cursor-pointer"
              >
                GO
              </button>
              {suggestBox}
            </div>
          </form>

          {/* Right: navigation & action buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Direct Page Links */}
            <div className="hidden xl:flex items-center gap-1 text-xs font-bold text-mute">
              <Link
                href="/games"
                className="rounded-xl px-2.5 py-2 hover:text-fg hover:bg-panel transition whitespace-nowrap"
              >
                🎮 Games
              </Link>
              <Link
                href="/guides"
                className="rounded-xl px-2.5 py-2 hover:text-fg hover:bg-panel transition whitespace-nowrap"
              >
                📘 Guides
              </Link>
              <Link
                href="/scores"
                className="rounded-xl px-2.5 py-2 hover:text-fg hover:bg-panel transition whitespace-nowrap"
              >
                🏆 Scores
              </Link>
              <Link
                href="/reviews"
                className="rounded-xl px-2.5 py-2 hover:text-fg hover:bg-panel transition whitespace-nowrap"
              >
                ⭐ Reviews
              </Link>
            </div>

            <a
              href="/api/random"
              rel="nofollow"
              aria-label="Play a random game"
              className="inline-flex items-center gap-1.5 rounded-xl bg-arcade px-3 py-2 text-xs font-extrabold text-ink ring-1 ring-arcade transition-all hover:scale-105 hover:brightness-110 active:scale-95 whitespace-nowrap"
            >
              <span>🎲</span>
              <span className="hidden sm:inline">Random</span>
            </a>

            <button
              type="button"
              onClick={() => setVaultOpen(true)}
              className="group hidden lg:flex items-center gap-1.5 rounded-xl bg-panel px-3 py-2 text-xs font-extrabold text-fg ring-1 ring-edge transition-all hover:bg-arcade hover:text-ink hover:ring-arcade cursor-pointer whitespace-nowrap"
            >
              <span>🕹️</span>
              <span className="2xl:inline hidden">Recent</span>
              {recentCount > 0 && (
                <span className="rounded-full bg-arcade px-1.5 text-[10px] font-black text-ink group-hover:bg-ink group-hover:text-arcade">
                  {recentCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "light" ? "Switch to Dark theme" : "Switch to Light theme"}
              aria-label={`Switch theme (current: ${theme})`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-panel px-2.5 py-2 text-xs font-extrabold text-fg ring-1 ring-edge transition-all hover:ring-arcade hover:scale-105 cursor-pointer whitespace-nowrap"
            >
              <span>{theme === "light" ? "☀️" : "🌙"}</span>
              <span className="hidden sm:inline capitalize">{theme}</span>
            </button>

            <Link
              href="/profile"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-panel px-3 py-2 text-xs font-extrabold text-fg ring-1 ring-edge transition-all hover:ring-arcade hover:scale-105 whitespace-nowrap"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-ink text-[10px] font-black text-arcade ring-1 ring-arcade/40">
                L{playerLevel}
              </span>
              <span>{user ? "Profile" : "Me"}</span>
            </Link>

            {!user && (
              <button
                type="button"
                onClick={openAuthModal}
                className="hidden 2xl:inline-flex items-center gap-1 rounded-xl bg-ink px-2.5 py-2 text-xs font-extrabold text-arcade ring-1 ring-edge hover:ring-arcade transition cursor-pointer whitespace-nowrap"
              >
                <span>☁️</span>
                <span>Sync</span>
              </button>
            )}


          </div>
        </div>
        {/* Category pill bar (swipe sideways on phones) */}
        <nav aria-label="Game categories" className="relative border-t border-white/5">
          {canLeft && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-ink/90 to-transparent"
                aria-hidden
              />
              <button
                type="button"
                onClick={() => scrollPills(-1)}
                aria-label="Scroll categories left"
                className="absolute left-2 top-1/2 z-20 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-panel text-sm font-black text-fg ring-1 ring-edge transition hover:bg-arcade hover:text-ink sm:flex cursor-pointer"
              >
                ‹
              </button>
            </>
          )}
          {canRight && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-ink/90 to-transparent"
                aria-hidden
              />
              <button
                type="button"
                onClick={() => scrollPills(1)}
                aria-label="Scroll categories right"
                className="absolute right-2 top-1/2 z-20 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-panel text-sm font-black text-fg ring-1 ring-edge transition hover:bg-arcade hover:text-ink sm:flex cursor-pointer"
              >
                ›
              </button>
            </>
          )}
          <div ref={pillRef} className="no-scrollbar flex items-center gap-2 overflow-x-auto scroll-smooth px-4 py-2 sm:px-6 min-[1440px]:px-[calc((100%-1440px)/2+1.5rem)]">
            <Link href="/" prefetch={false} className={pillClass(pathname === "/")}>
              <span>🏠</span>
              <span>All</span>
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${encodeURIComponent(cat.slug)}`}
                prefetch={false}
                className={pillClass(activeCat === cat.slug)}
              >
                <span>{cat.icon || "🎮"}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
            {COLLECTIONS.map((c) => (
              <Link
                key={c.slug}
                href={`/collection/${c.slug}`}
                prefetch={false}
                className={pillClass(activeTag === c.slug)}
              >
                <span>{c.icon}</span>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Slide-out category drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={close} />
          <aside className="relative z-10 flex h-full w-72 sm:w-80 flex-col border-r border-edge bg-panel p-5 text-fg shadow-2xl">
            <div className="flex items-center justify-between border-b border-edge pb-4">
              <div className="flex items-center gap-2.5">
                <ArcadiaLogo className="h-7 w-7" />
                <h2 className="font-display text-base font-extrabold text-fg">Browse Games</h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="rounded-lg bg-ink px-2.5 py-1 text-xs font-bold text-mute hover:text-fg ring-1 ring-edge cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Mobile search with suggestions */}
            <form onSubmit={onSearch} className="relative mt-4 flex md:hidden gap-2" role="search">
              <input
                ref={mobileSearchRef}
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setShowSuggest(true);
                }}
                onFocus={() => setShowSuggest(true)}
                placeholder="Search games..."
                aria-label="Search games"
                autoComplete="off"
                className="flex-1 rounded-xl bg-ink px-3 py-2 text-sm text-fg ring-1 ring-edge"
              />
              <button type="submit" className="rounded-xl bg-arcade px-3 py-2 text-xs font-bold text-ink">
                Go
              </button>
              {suggestBox}
            </form>

            <div className="no-scrollbar mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
              {/* Profile Level & Sync Banner */}
              <div className="rounded-2xl bg-ink p-3 ring-1 ring-edge flex items-center justify-between">
                <Link href="/profile" onClick={close} className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 flex-col items-center justify-center rounded-xl bg-panel text-xs font-black text-arcade ring-1 ring-arcade">
                    L{playerLevel}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-fg">{user ? (user.email ? user.email.split("@")[0] : "Player") : "Guest Player"}</p>
                    <p className="text-[10px] text-mute">{user ? "☁️ Synced to Cloud" : "💾 Auto-saved on device"}</p>
                  </div>
                </Link>
                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      openAuthModal();
                    }}
                    className="rounded-lg bg-arcade px-2.5 py-1.5 text-[11px] font-extrabold text-ink cursor-pointer"
                  >
                    Sync
                  </button>
                )}
              </div>

              {/* 1. Explore */}
              <div className="space-y-1">
                <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-arcade">
                  Explore
                </p>
                <Link href="/" onClick={close} className={itemClass(pathname === "/")}>
                  <span className="flex items-center gap-2.5">
                    <span className="text-base">🏠</span>
                    <span>Home</span>
                  </span>
                </Link>
                <Link href="/games" onClick={close} className={itemClass(pathname === "/games")}>
                  <span className="flex items-center gap-2.5">
                    <span className="text-base">🎮</span>
                    <span>All Games</span>
                  </span>
                </Link>
                <Link href="/scores" onClick={close} className={itemClass(pathname === "/scores")}>
                  <span className="flex items-center gap-2.5">
                    <span className="text-base">🏆</span>
                    <span>Scores & Leaderboard</span>
                  </span>
                </Link>
                <Link href="/reviews" onClick={close} className={itemClass(pathname === "/reviews")}>
                  <span className="flex items-center gap-2.5">
                    <span className="text-base">⭐</span>
                    <span>Player Reviews</span>
                  </span>
                </Link>
              </div>

              <div className="section-divider my-2" />

              {/* 2. Collections */}
              <div className="space-y-1.5">
                <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-sun">
                  Trending Collections
                </p>
                {COLLECTIONS.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/collection/${c.slug}`}
                    onClick={close}
                    className={itemClass(activeTag === c.slug)}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className="text-base">{c.icon}</span>
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="text-[10px] text-arcade opacity-0 group-hover:opacity-100">→</span>
                  </Link>
                ))}
              </div>

              <div className="section-divider my-2" />

              {/* 3. Categories */}
              <div className="space-y-1.5">
                <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-mute">
                  Game Categories
                </p>
                {categories.length === 0 && (
                  <p className="px-2 text-xs text-mute">Categories could not load. Please refresh the page.</p>
                )}
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${encodeURIComponent(cat.slug)}`}
                    onClick={close}
                    className={itemClass(activeCat === cat.slug)}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className="text-base">{cat.icon || "🎮"}</span>
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="text-[10px] text-arcade opacity-0 group-hover:opacity-100">→</span>
                  </Link>
                ))}
              </div>

              <div className="section-divider my-2" />

              {/* 4. Info & Account */}
              <div className="space-y-1 text-xs">
                <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-mute">
                  Info &amp; Account
                </p>
                <Link href="/about" onClick={close} className={itemClass(pathname === "/about")}>
                  <span className="flex items-center gap-2.5">
                    <span>🛡️</span>
                    <span>About &amp; DMCA</span>
                  </span>
                </Link>
                <Link href="/help" onClick={close} className={itemClass(pathname === "/help")}>
                  <span className="flex items-center gap-2.5">
                    <span>❓</span>
                    <span>Help &amp; FAQ</span>
                  </span>
                </Link>
                <Link href="/signup" onClick={close} className={itemClass(pathname === "/signup")}>
                  <span className="flex items-center gap-2.5">
                    <span>☁️</span>
                    <span>Sign Up / Cloud Save</span>
                  </span>
                </Link>
                <Link href="/feedback" onClick={close} className={itemClass(pathname === "/feedback")}>
                  <span className="flex items-center gap-2.5">
                    <span>💬</span>
                    <span>Feedback</span>
                  </span>
                </Link>
              </div>
            </div>

            <div className="mt-4 border-t border-edge pt-3 flex items-center justify-between text-[11px] text-mute">
              <Link href="/about" onClick={close} className="font-bold text-arcade hover:underline">
                🛡️ About & DMCA
              </Link>
              <Link href="/feedback" onClick={close} className="font-bold text-sun hover:underline">
                💬 Feedback
              </Link>
            </div>
          </aside>
        </div>
      )}

      <VaultDrawer open={vaultOpen} onClose={() => setVaultOpen(false)} />
    </>
  );
}

export default function Navbar(props: NavbarProps) {
  return (
    <Suspense fallback={<div className="h-14 w-full border-b border-edge bg-ink" />}>
      <NavbarInner {...props} />
    </Suspense>
  );
}
