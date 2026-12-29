"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { pushRecent } from "@/lib/recent";
import { readFavorites, toggleFavorite } from "@/lib/favorites";
import { recordPlay, saveGameState } from "@/lib/progress";
import { formatCount } from "@/lib/format";
import { supabase } from "@/lib/supabaseClient";

type CloudSavePayload = Record<string, unknown> | unknown[] | string | number | boolean | null;

interface PlaygamaWrapHostAuth {
  isLoggedIn: boolean;
  userId: string | null;
  userName: string | null;
  avatarUrl: string | null;
}

interface PlaygamaWrapHostCloudSave {
  load: (gameKey?: string) => Promise<CloudSavePayload>;
  save: (data: CloudSavePayload, gameKey?: string) => Promise<void>;
}

interface PlaygamaWrapHostConfig {
  clid: string;
  container: HTMLElement;
  gameUrl: string;
  auth: PlaygamaWrapHostAuth;
  cloudSave: PlaygamaWrapHostCloudSave;
  onReady?: () => void;
  onError?: (err?: unknown) => void;
}

interface PlaygamaWrapHostAPI {
  init: (config: PlaygamaWrapHostConfig) => Promise<unknown> | unknown;
  destroy?: () => void;
}

declare global {
  interface Window {
    PlaygamaWrapHost?: PlaygamaWrapHostAPI;
  }
}

const DEFAULT_PLAYGAMA_CLID = "p_14a3441d-ad92-4cfe-be9f-8da30201a634";

function loadWrapHostScript(sdkUrl: string): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.PlaygamaWrapHost) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>('script[data-playgama-wraphost="true"]');
  if (existing) {
    if (existing.dataset.loaded === "true") return Promise.resolve();
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("WrapHost SDK failed to load")), { once: true });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = sdkUrl;
    script.async = true;
    script.dataset.playgamaWraphost = "true";
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true }
    );
    script.addEventListener("error", () => reject(new Error("WrapHost SDK failed to load")), { once: true });
    document.head.appendChild(script);
  });
}

function normalizeSavePayload(data: CloudSavePayload): CloudSavePayload {
  if (typeof data !== "string") return data ?? {};
  try {
    return JSON.parse(data) as CloudSavePayload;
  } catch {
    return { raw: data };
  }
}

type GameObj = {
  slug: string;
  title: string;
  iframeUrl: string;
  thumbnailUrl: string;
  width?: number;
  height?: number;
  likeCount?: number;
  dislikeCount?: number;
  wrapHostBundleUrl?: string;
};

type Props = {
  slug?: string;
  title?: string;
  iframeUrl?: string;
  thumbnailUrl?: string;
  categoryName?: string;
  game?: GameObj;
  wrapHostBundleUrl?: string;
  wrapHostSdkUrl?: string;
  clid?: string;
};

type Vote = "like" | "dislike" | null;

const btn =
  "inline-flex items-center gap-1.5 rounded-xl bg-ink px-3 py-1.5 text-xs font-bold text-mute ring-1 ring-edge transition hover:text-fg hover:ring-arcade cursor-pointer";

export default function GamePlayer(props: Props) {
  const slug = props.game?.slug || props.slug || "";
  const title = props.game?.title || props.title || "Arcadia Game";
  const rawIframeUrl = props.game?.iframeUrl || props.iframeUrl || "";
  const thumbnailUrl = props.game?.thumbnailUrl || props.thumbnailUrl || "";
  const gw = props.game?.width ?? 0;
  const gh = props.game?.height ?? 0;
  const isPortrait = gw > 0 && gh > 0 && gh > gw;

  const stageRef = useRef<HTMLDivElement>(null);
  const wrapHostContainerRef = useRef<HTMLDivElement>(null);
  const autoStartedRef = useRef(false);
  const launchLoggedRef = useRef(false);

  const wrapHostBundleUrl = props.wrapHostBundleUrl || props.game?.wrapHostBundleUrl || "";
  const wrapHostSdkUrl = (props.wrapHostSdkUrl ?? process.env.NEXT_PUBLIC_PLAYGAMA_WRAPHOST_SDK ?? "").trim();
  const clid = props.clid || process.env.NEXT_PUBLIC_PLAYGAMA_CLID || DEFAULT_PLAYGAMA_CLID;
  const isPlaygama = rawIframeUrl.includes("playgama.com");

  const [wrapHostFailed, setWrapHostFailed] = useState(false);
  const useWrapHost = Boolean(wrapHostBundleUrl && wrapHostSdkUrl && !wrapHostFailed);

  const [started, setStarted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const [theater, setTheater] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);

  const [saved, setSaved] = useState(false);
  const [reported, setReported] = useState(false);

  const [vote, setVote] = useState<Vote>(null);
  const [likes, setLikes] = useState(props.game?.likeCount ?? 0);
  const [dislikes, setDislikes] = useState(props.game?.dislikeCount ?? 0);
  const voteKey = `arcadia:vote:${slug}`;

  const finalIframeUrl = (() => {
    try {
      const u = new URL(rawIframeUrl);
      if (
        u.hostname.includes("gamemonetize") ||
        u.hostname.includes("gamedistribution")
      ) {
        if (!u.pathname.endsWith("/")) u.pathname += "/";
        const gameUrl = `https://arcadiagames.app/game/${slug}`;
        u.searchParams.set("gd_sdk_referrer_url", gameUrl);
        u.searchParams.set("referrer_url", gameUrl);
      }
      return u.toString();
    } catch {
      return rawIframeUrl;
    }
  })();

  useEffect(() => setSaved(readFavorites().some((g) => g.slug === slug)), [slug]);

  /* Page shortcuts: F = fullscreen, L = lights off (the game keeps its own keys) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest?.("input, textarea, select, [contenteditable]")) return;
      const k = e.key.toLowerCase();
      if (k === "l") setTheater((t) => !t);
      if (k === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void stageRef.current?.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Remember this player's earlier vote */
  useEffect(() => {
    try {
      const v = localStorage.getItem(voteKey);
      if (v === "like" || v === "dislike") setVote(v);
    } catch {}
  }, [voteKey]);

  /* Listen for in-game state saves from iframes (e.g. level completion) */
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      try {
        if (e.data && e.data.type === "arcadia:game-state" && e.data.slug) {
          saveGameState(e.data.slug, e.data.data);
        }
      } catch {}
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  /* Track real browser fullscreen on/off */
  useEffect(() => {
    const onChange = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const d = document as any;
      setIsFs(Boolean(document.fullscreenElement || d.webkitFullscreenElement));
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  /* Esc closes Lights Off / phone fullscreen */
  useEffect(() => {
    if (!theater && !pseudoFs) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTheater(false);
        setPseudoFs(false);
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [theater, pseudoFs]);

  /* While a game is running, arrow keys and space control the game, not the page */
  useEffect(() => {
    if (!started) return;
    const keys = [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
    const onKey = (e: KeyboardEvent) => {
      if (!keys.includes(e.key)) return;
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName;
      // Let people type normally in the comment box and search
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey, { passive: false });
    return () => window.removeEventListener("keydown", onKey);
  }, [started]);

  /* Mode A: PlaygamaWrapHost self-hosted bundle (active only when bundle + SDK URLs are configured) */
  useEffect(() => {
    if (!useWrapHost) return;
    let cancelled = false;
    setStarted(true);
    setLoaded(false);

    (async () => {
      try {
        await loadWrapHostScript(wrapHostSdkUrl);
        if (cancelled) return;
        const wrapHost = window.PlaygamaWrapHost;
        const container = wrapHostContainerRef.current;
        if (!wrapHost || !container) {
          throw new Error("PlaygamaWrapHost unavailable");
        }

        const { data: authData } = await supabase.auth.getUser();
        const user = authData?.user ?? null;
        const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
        const userName =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          (typeof meta.username === "string" && meta.username) ||
          user?.email?.split("@")[0] ||
          null;
        const avatarUrl = typeof meta.avatar_url === "string" ? meta.avatar_url : null;

        logGameLaunch();

        await wrapHost.init({
          clid,
          container,
          gameUrl: wrapHostBundleUrl,
          auth: {
            isLoggedIn: Boolean(user),
            userId: user?.id ?? null,
            userName,
            avatarUrl,
          },
          cloudSave: {
            load: async (gameKey?: string) => {
              const targetSlug = gameKey || slug;
              if (user) {
                const { data } = await supabase
                  .from("game_cloud_saves")
                  .select("save_data")
                  .eq("user_id", user.id)
                  .eq("game_slug", targetSlug)
                  .maybeSingle();
                return (data?.save_data as CloudSavePayload) ?? null;
              }
              try {
                const raw = localStorage.getItem(`arcadia_save_${targetSlug}`);
                return raw ? (JSON.parse(raw) as CloudSavePayload) : null;
              } catch {
                return null;
              }
            },
            save: async (data: CloudSavePayload, gameKey?: string) => {
              const targetSlug = gameKey || slug;
              const normalizedData = normalizeSavePayload(data);
              if (user) {
                await supabase
                  .from("game_cloud_saves")
                  .upsert(
                    {
                      user_id: user.id,
                      game_slug: targetSlug,
                      save_data: normalizedData,
                      updated_at: new Date().toISOString(),
                    },
                    { onConflict: "user_id,game_slug" }
                  );
                return;
              }
              try {
                localStorage.setItem(`arcadia_save_${targetSlug}`, JSON.stringify(normalizedData));
              } catch {}
            },
          },
          onReady: () => {
            if (!cancelled) setLoaded(true);
          },
          onError: () => {
            if (!cancelled) setWrapHostFailed(true);
          },
        });
      } catch {
        if (!cancelled) setWrapHostFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      try {
        window.PlaygamaWrapHost?.destroy?.();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useWrapHost, wrapHostBundleUrl, wrapHostSdkUrl, clid, slug, iframeKey]);

  /* Mode B: Skip Arcadia's extra Play cover for Playgama iframe games */
  useEffect(() => {
    if (useWrapHost || !isPlaygama || autoStartedRef.current) return;
    autoStartedRef.current = true;
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useWrapHost, isPlaygama, slug]);

  /* Safety: hide the loader after 10s even if the game never reports "loaded" */
  useEffect(() => {
    if (!started || loaded) return;
    const t = setTimeout(() => setLoaded(true), 10000);
    return () => clearTimeout(t);
  }, [started, loaded, iframeKey]);

  const logGameLaunch = () => {
    if (!slug || launchLoggedRef.current) return;
    launchLoggedRef.current = true;
    pushRecent({ slug, title, thumbnailUrl });
    recordPlay(slug);
    saveGameState(slug, { lastPlayed: Date.now(), title });
    fetch("/api/play", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  };

  const startGame = () => {
    if (started) return;
    setStarted(true);
    setLoaded(false);
    logGameLaunch();
  };

  const reloadGame = () => {
    setLoaded(false);
    setIframeKey((k) => k + 1);
  };

  const enterFullscreen = async () => {
    if (!started) startGame();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const el = stageRef.current as any;
    if (!el) return;
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    if (request) {
      try {
        await request.call(el);
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (screen.orientation as any)?.lock?.(isPortrait ? "portrait" : "landscape");
        } catch {}
        return;
      } catch {}
    }
    setPseudoFs(true); // iPhone fallback
  };

  const exitFullscreen = async () => {
    if (pseudoFs) {
      setPseudoFs(false);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const d = document as any;
    const exit = d.exitFullscreen || d.webkitExitFullscreen;
    if (exit) {
      try {
        await exit.call(d);
      } catch {}
    }
  };

  const castVote = (next: "like" | "dislike") => {
    const newVote: Vote = vote === next ? null : next;
    let dLike = 0;
    let dDislike = 0;
    if (vote === "like") dLike -= 1;
    if (vote === "dislike") dDislike -= 1;
    if (newVote === "like") dLike += 1;
    if (newVote === "dislike") dDislike += 1;

    setVote(newVote);
    setLikes((n) => Math.max(0, n + dLike));
    setDislikes((n) => Math.max(0, n + dDislike));
    try {
      if (newVote) localStorage.setItem(voteKey, newVote);
      else localStorage.removeItem(voteKey);
    } catch {}

    if (!slug || !newVote) return;
    fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, vote: newVote === "like" ? 1 : -1 }),
    }).catch(() => {});
  };

  const shareGame = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
      alert("Game link copied!");
    }
  };

  const reportBroken = async () => {
    if (reported) return;
    setReported(true);
    await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, reason: "Player reported issue" }),
    }).catch(() => {});
  };

  const totalVotes = likes + dislikes;
  const likePct = totalVotes > 0 ? Math.round((likes / totalVotes) * 100) : 0;
  const fullOn = isFs || pseudoFs;

  const hasAspect = gw > 0 && gh > 0;
  const normalSize = isPortrait
    ? "mx-auto w-full max-w-[460px] sm:max-w-[520px] max-h-[calc(100vh-140px)] min-h-[460px] rounded-2xl"
    : hasAspect
    ? "mx-auto w-full max-h-[calc(100vh-140px)] min-h-[300px] sm:min-h-[440px] rounded-2xl"
    : "w-full aspect-[16/9] sm:aspect-auto sm:h-[calc(100vh-140px)] sm:min-h-[460px] sm:max-h-[860px] rounded-2xl";

  const stageStyle: CSSProperties | undefined =
    !fullOn && !theater && hasAspect ? { aspectRatio: `${gw} / ${gh}` } : undefined;

  const wrapperClass = pseudoFs
    ? "fixed inset-0 z-[70] bg-black"
    : theater
    ? "fixed inset-0 z-[60] bg-black/95 p-3 sm:p-6 flex flex-col justify-center"
    : "w-full";

  const stageClass =
    "relative overflow-hidden bg-black flex items-center justify-center " +
    (fullOn
      ? "h-full w-full"
      : theater
      ? "w-full h-[calc(100vh-100px)] rounded-2xl ring-1 ring-edge"
      : normalSize + " ring-1 ring-edge shadow-2xl shadow-arcade/10 player-frame");

  return (
    <div className={wrapperClass}>
      <div ref={stageRef} className={stageClass} style={stageStyle}>
        {/* ---------- PLAY SCREEN ---------- */}
        {!started && (
          <button
            type="button"
            onClick={startGame}
            className="group absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 overflow-hidden cursor-pointer"
            aria-label={`Play ${title}`}
          >
            {thumbnailUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt={`${title} backdrop`}
                aria-hidden
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
              />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
            {thumbnailUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt={title}
                className="relative w-40 rounded-2xl shadow-2xl shadow-arcade/30 ring-2 ring-arcade/60 transition duration-300 group-hover:scale-105 sm:w-60"
              />
            )}
            <span className="relative block px-4 text-center font-display text-xl font-bold text-fg sm:text-3xl">
              {title}
            </span>
            <span className="relative inline-flex items-center gap-2 rounded-full bg-sun px-8 py-3 font-display text-lg font-extrabold text-ink shadow-lg shadow-sun/40 transition duration-300 group-hover:scale-110">
              ▶ PLAY NOW
            </span>
          </button>
        )}

        {/* ---------- GAME ---------- */}
        {useWrapHost && (
          <div ref={wrapHostContainerRef} className="h-full w-full" aria-label={title} />
        )}
        {!useWrapHost && started && (
          <iframe
            key={iframeKey}
            src={finalIframeUrl}
            title={title}
            onLoad={(e) => {
              setLoaded(true);
              // Give the keyboard to the game right away
              try {
                e.currentTarget.focus({ preventScroll: true });
              } catch {}
            }}
            className="h-full w-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-downloads"
            allow="accelerometer *; autoplay *; clipboard-write *; encrypted-media *; fullscreen *; gamepad *; gyroscope *; picture-in-picture *; pointer-lock *; web-share *; xr-spatial-tracking *; screen-wake-lock *; storage-access *; attribution-reporting *"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}

        {/* ---------- LOADING SCREEN (energy orb) ---------- */}
        {started && !loaded && (
          <div
            className="player-loading"
            style={thumbnailUrl ? ({ "--thumb": `url("${thumbnailUrl}")` } as CSSProperties) : undefined}
          >
            <div className="player-loading-inner">
              <div className="energy-stage">
                <div className="energy-aura" />
                <div className="energy-ring r1" />
                <div className="energy-ring r2" />
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className="energy-p"
                    style={{ "--a": `${i * 45}deg`, "--i": i } as CSSProperties}
                  />
                ))}
                <div className="energy-core">
                  <span className="swirl s1" />
                  <span className="swirl s2" />
                  <span className="swirl s3" />
                </div>
              </div>
              <p className="energy-label">Loading {title}</p>
              <div className="energy-bar"><i /></div>
            </div>
          </div>
        )}

        {/* ---------- EXIT BUTTON (fullscreen) ---------- */}
        {fullOn && (
          <button
            type="button"
            onClick={exitFullscreen}
            className="absolute right-3 top-3 z-30 rounded-full bg-black/70 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur cursor-pointer"
          >
            ✕ Exit
          </button>
        )}
      </div>

      {/* ---------- TOOLBAR ---------- */}
      {!pseudoFs && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-panel px-4 py-3 ring-1 ring-edge">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-ink p-1 ring-1 ring-edge">
              <button
                type="button"
                onClick={() => castVote("like")}
                aria-pressed={vote === "like"}
                className={
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer " +
                  (vote === "like" ? "bg-arcade text-ink" : "text-mute hover:text-fg")
                }
              >
                👍 {formatCount(likes)}
              </button>
              <button
                type="button"
                onClick={() => castVote("dislike")}
                aria-pressed={vote === "dislike"}
                className={
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer " +
                  (vote === "dislike" ? "bg-red-500 text-white" : "text-mute hover:text-fg")
                }
              >
                👎 {formatCount(dislikes)}
              </button>
            </div>

            {totalVotes > 0 && (
              <div className="flex items-center gap-2" title={`${likePct}% of players liked this`}>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-edge">
                  <div className="h-full bg-arcade" style={{ width: `${likePct}%` }} />
                </div>
                <span className="text-[11px] font-semibold text-mute">{likePct}% liked</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSaved(toggleFavorite({ slug, title, thumbnailUrl }))}
              aria-pressed={saved}
              className={btn}
            >
              {saved ? "♥ Saved" : "♡ Save"}
            </button>
            <button type="button" onClick={shareGame} className={btn}>
              ↗ Share
            </button>
            <button
              type="button"
              onClick={reportBroken}
              className={btn + (reported ? " text-red-400" : "")}
            >
              {reported ? "Reported" : "⚑ Report"}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={reloadGame} className={btn} disabled={!started}>
              ↻ Reload
            </button>
            <button type="button" onClick={() => setTheater(!theater)} className={btn}>
              {theater ? "☀ Lights On (L)" : "🌙 Lights Off (L)"}
            </button>
            <button
              type="button"
              onClick={fullOn ? exitFullscreen : enterFullscreen}
              className="rounded-xl bg-arcade px-4 py-1.5 text-xs font-extrabold text-ink shadow-md shadow-arcade/30 transition hover:brightness-110 cursor-pointer"
            >
              ⛶ Fullscreen (F)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
