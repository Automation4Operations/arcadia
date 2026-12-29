import Link from "next/link";
import GameGrid from "@/components/GameGrid";
import { getTrending } from "@/lib/queries";

export default async function NotFound() {
  const games = await getTrending(12).catch(() => []);
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-black text-fg">This page is not available</h1>
      <p className="mt-2 text-sm text-mute">
        The game may have been removed. Try one of these, or <Link href="/games" className="text-arcade underline">browse all games</Link>.
      </p>
      <GameGrid title="Popular games" games={games} leadFeatured={false} />
    </div>
  );
}
