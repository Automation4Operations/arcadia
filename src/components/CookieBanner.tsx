"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "arcadia:cookie_consent:v1";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      } else if (saved === "essential") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const w = window as any;
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.requestNonPersonalizedAds = 1;
      }
    } catch {
      setVisible(true);
    }

    const onOpen = () => setVisible(true);
    window.addEventListener("arcadia:open-cookie-consent", onOpen);
    return () => window.removeEventListener("arcadia:open-cookie-consent", onOpen);
  }, []);

  const saveChoice = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
      document.cookie = `arcadia_consent=${choice}; path=/; max-age=${60 * 60 * 24 * 180}; SameSite=Lax`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.requestNonPersonalizedAds = choice === "essential" ? 1 : 0;
    } catch {
      // Ignore storage errors in strict privacy modes
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie and Privacy Consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-edge bg-panel/95 p-4 backdrop-blur-xl shadow-2xl sm:bottom-4 sm:left-4 sm:right-4 sm:mx-auto sm:max-w-3xl sm:rounded-2xl sm:border"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-xs text-mute">
          <p className="font-display text-sm font-extrabold text-fg">
            🍪 Cookies &amp; Privacy on Arcadia Games
          </p>
          <p className="leading-relaxed">
            We use essential storage to save your game progress and cookies from{" "}
            <strong className="text-fg">Google AdSense</strong> to keep all games free. Read our{" "}
            <Link href="/privacy" className="font-semibold text-arcade underline hover:brightness-110">
              Privacy &amp; Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="font-semibold text-arcade underline hover:brightness-110">
              Terms
            </Link>
            .
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice("essential")}
            className="rounded-xl bg-ink px-3.5 py-2 text-xs font-bold text-mute ring-1 ring-edge transition hover:text-fg hover:ring-arcade cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice("accepted")}
            className="rounded-xl bg-arcade px-4 py-2 text-xs font-extrabold text-ink shadow-md shadow-arcade/25 transition hover:brightness-110 cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}
