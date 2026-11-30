import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy & Cookie Policy | Arcadia Games",
  description:
    "Read the Privacy Policy and Cookie Policy for Arcadia Games (arcadiagames.app), including Google AdSense advertising cookie disclosures and opt-out options.",
  alternates: { canonical: "https://arcadiagames.app/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-fg">
      <div className="rounded-3xl bg-panel p-6 sm:p-8 ring-1 ring-edge shadow-2xl space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-arcade/15 px-3.5 py-1 text-xs font-extrabold text-arcade ring-1 ring-arcade/30">
          🔒 Privacy &amp; Cookie Policy
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-fg">
          Privacy Policy &amp; Cookie Policy
        </h1>
        <p className="text-xs text-mute">Last updated: November 30, 2026</p>

        <p className="text-sm text-mute leading-relaxed">
          At <strong className="text-fg">Arcadia Games (https://arcadiagames.app)</strong>, protecting your privacy is
          important to us. This Privacy Policy and Cookie Policy explains what information is collected when you play
          browser games on our website, how cookies and third-party advertising partners (including Google AdSense) work,
          and how you can control your preferences.
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">
            1. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-mute leading-relaxed">
            <li>
              <strong className="text-fg">Guest Gameplay Data:</strong> You can play games without creating an account.
              Your recent games, votes, and local XP progress are saved locally in your browser via{" "}
              <code className="text-fg">localStorage</code>.
            </li>
            <li>
              <strong className="text-fg">Optional Cloud Save Accounts:</strong> If you choose to sign up with Email or
              Google Sign-In, we store your email address and synced game progress securely via Supabase solely to
              restore your levels and XP across devices.
            </li>
            <li>
              <strong className="text-fg">Standard Server &amp; Security Logs:</strong> Like most websites, our hosting
              and CDN providers (Cloudflare / Vercel) temporarily process IP addresses and browser user-agents to prevent
              abuse and keep the site fast and secure.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">
            2. Google AdSense &amp; Third-Party Advertising Cookies
          </h2>
          <p className="text-sm text-mute leading-relaxed">
            We partner with <strong className="text-fg">Google AdSense</strong> and authorized HTML5 game distribution
            networks (such as GameMonetize) to keep Arcadia Games 100% free to play:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-mute leading-relaxed">
            <li>
              Third-party vendors, including <strong className="text-fg">Google</strong>, use cookies to serve ads based
              on a user&apos;s prior visits to <strong className="text-fg">arcadiagames.app</strong> or other websites.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your
              visit to our site and/or other sites on the Internet.
            </li>
            <li>
              You may opt out of personalized advertising by visiting{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-arcade underline"
              >
                Google Ads Settings
              </a>{" "}
              or{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-arcade underline"
              >
                www.aboutads.info
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">
            3. Cookie Policy &amp; Types of Cookies Used
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-ink p-4 ring-1 ring-edge">
              <h3 className="font-display text-sm font-bold text-arcade">Essential &amp; Functional Storage</h3>
              <p className="mt-1 text-xs text-mute leading-relaxed">
                Required for remembering your cookie consent choice, keeping your Cloud Save session signed in, and
                storing your local game progress and likes.
              </p>
            </div>
            <div className="rounded-2xl bg-ink p-4 ring-1 ring-edge">
              <h3 className="font-display text-sm font-bold text-sun">Advertising &amp; Measurement Cookies</h3>
              <p className="mt-1 text-xs text-mute leading-relaxed">
                Used by Google AdSense and embedded game SDKs to deliver relevant ads, limit repetitive ads, and measure
                ad performance. If you choose &quot;Essential Only&quot; in our consent banner, non-personalized ads are
                requested.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-extrabold text-fg">
            4. Children&apos;s Privacy &amp; Your Rights
          </h2>
          <p className="text-sm text-mute leading-relaxed">
            Arcadia Games does not knowingly collect personal information from children under 13 (or under the applicable
            minimum age in your jurisdiction). You may request access to, correction of, or deletion of your Cloud Save
            account at any time by emailing{" "}
            <a href="mailto:contact@arcadiagames.app" className="text-sun underline">
              contact@arcadiagames.app
            </a>
            .
          </p>
        </section>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/terms"
            className="rounded-xl bg-ink px-4 py-2 text-xs font-bold text-fg ring-1 ring-edge hover:ring-arcade"
          >
            Read Terms of Service →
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
