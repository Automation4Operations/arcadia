export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

/** Strip raw markdown, How-to-Play/FAQ boilerplate, and truncate cleanly for cards. */
export function cleanCardExcerpt(raw?: string | null, maxLen = 135): string {
  if (!raw) return "";
  let t = raw
    .replace(/<[^>]+>/g, " ")
    .replace(/(?:^|\s)(?:#{1,6}\s*(?:Overview|How to Play|Controls|Pro Tips|Frequently Asked Questions)|How to Play:|Controls:|Pro Tips:|Frequently Asked Questions\s*\(FAQs\):)[\s\S]*/i, "")
    .replace(/#{1,6}\s*/g, "")
    .replace(/\*\*|__/g, "")
    .replace(/`+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= maxLen) return t;
  const cut = t.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trimEnd() + "…";
}

/**
 * Playgama's static.playgama.com serves ~1.8MB raw PNGs regardless of ?width=.
 * Proxy only Playgama thumbnails through wsrv.nl to serve ~12KB WebP with instant CDN caching.
 */
export function optimizeThumbUrl(url: string, width = 420): string {
  if (!url) return url;
  if (url.includes("static.playgama.com")) {
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&output=webp&q=80`;
  }
  return url;
}
