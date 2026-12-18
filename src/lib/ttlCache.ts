/**
 * Isolate-local in-memory TTL cache for runtime SSR queries.
 * Avoids Next.js `unstable_cache`, which writes to Cloudflare Workers'
 * read-only `StaticAssetsIncrementalCache`.
 */
export function createTtlCache<Args extends unknown[], V>(
  loader: (...args: Args) => Promise<V>,
  ttlMs: number,
  options?: { shouldCache?: (value: V) => boolean; maxEntries?: number },
): (...args: Args) => Promise<V> {
  const entries = new Map<string, { value: V; expiresAt: number }>();
  const pending = new Map<string, Promise<V>>();
  const maxEntries = options?.maxEntries ?? 250;

  return async (...args: Args): Promise<V> => {
    const key = args.length === 0 ? "" : JSON.stringify(args);
    const now = Date.now();
    const cached = entries.get(key);
    if (cached && now < cached.expiresAt) {
      return cached.value;
    }

    const active = pending.get(key);
    if (active) {
      return active;
    }

    const promise = loader(...args)
      .then((value) => {
        if (!options?.shouldCache || options.shouldCache(value)) {
          if (entries.size >= maxEntries && !entries.has(key)) {
            const oldestKey = entries.keys().next().value;
            if (oldestKey !== undefined) {
              entries.delete(oldestKey);
            }
          }
          entries.set(key, { value, expiresAt: Date.now() + ttlMs });
        }
        return value;
      })
      .finally(() => {
        pending.delete(key);
      });

    pending.set(key, promise);
    return promise;
  };
}
