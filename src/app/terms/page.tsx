import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | Arcadia Games",
  description:
    "Terms of Service for Arcadia Games (arcadiagames.app), covering free browser gameplay, third-party HTML5 game embeds, Cloud Save accounts, and DMCA compliance.",
  alternates: { canonical: "https://arcadiagames.app/terms" },
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-fg">
      <div className="rounded-3xl bg-panel p-6 sm:p-8 ring-1 ring-edge shadow-2xl space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-sun/15 px-3.5 py-1 text-xs font-extrabold text-sun ring-1 ring-sun/30">
          📜 Terms of Service
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-fg">
          Terms of Service
        </h1>
        <p className="text-xs text-mute">Last updated: November 30, 2026</p>

        <p className="text-sm text-mute leading-relaxed">
          By accessing or playing games on <strong className="text-fg">Arcadia Games (https://arcadiagames.app)</strong>,
          you agree to the following Terms of Service. If you do not agree, please discontinue using the website.
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">1. Use of the Website</h2>
          <p className="text-sm text-mute leading-relaxed">
            Arcadia Games provides free browser-based HTML5 and 3D WebGL games for personal, non-commercial entertainment.
            You agree not to scrape, mirror, automate invalid ad clicks, or attempt to disrupt the availability of our
            services.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">2. Intellectual Property &amp; Third-Party Games</h2>
          <p className="text-sm text-mute leading-relaxed">
            Third-party games hosted or embedded via authorized publisher feeds (including GameMonetize) remain the
            intellectual property of their respective developers and publishers. If you are a copyright owner and wish to
            request removal of any content, please visit our{" "}
            <Link href="/about" className="text-arcade underline">
              About &amp; DMCA page
            </Link>{" "}
            or email{" "}
            <a href="mailto:contact@arcadiagames.app" className="text-sun underline">
              contact@arcadiagames.app
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">3. Cloud Save Accounts &amp; Community Content</h2>
          <p className="text-sm text-mute leading-relaxed">
            If you create a free Cloud Save account or post game comments/feedback, you are responsible for keeping your
            login details secure and avoiding abusive, unlawful, or spam content. We reserve the right to remove
            inappropriate comments or suspend abusive accounts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">4. Disclaimer of Warranties</h2>
          <p className="text-sm text-mute leading-relaxed">
            Arcadia Games is provided &quot;as is&quot; without warranties of any kind. While we test and monitor our
            catalog regularly, we cannot guarantee uninterrupted availability of third-party game servers.
          </p>
        </section>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/privacy"
            className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-fg ring-1 ring-edge hover:ring-arcade"
          >
            Read Privacy &amp; Cookie Policy →
          </Link>
          <Link
            href="/"
            className="rounded-xl bg-arcade px-4 py-2 text-xs font-extrabold text-ink hover:brightness-110"
          >
            ← Back to Games
          </Link>
        </div>
      </div>
    </main>
  );
}
