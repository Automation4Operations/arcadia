# Arcadia Games (`arcadiagames.app`)

[![Website](https://img.shields.io/badge/Live%20Portal-arcadiagames.app-0284c7?style=flat-square)](https://arcadiagames.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.3.8-black?style=flat-square)](https://nextjs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square)](https://workers.cloudflare.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%26%20Auth-3ecf8e?style=flat-square)](https://supabase.com/)

Instant browser-based **HTML5 & 3D WebGL gaming portal** featuring **900+ curated free online games** playable on desktop, Chromebook, and mobile with zero downloads and optional cross-device Cloud Save.

- **Live Portal:** [https://arcadiagames.app](https://arcadiagames.app)
- **GitHub Pages Showcase:** [https://automation4operations.github.io/arcadia/](https://automation4operations.github.io/arcadia/)
- **All Games Directory:** [https://arcadiagames.app/games](https://arcadiagames.app/games)
- **Browser Gaming Guides:** [https://arcadiagames.app/guides](https://arcadiagames.app/guides)

---

## Key Features

- **12 Game Categories & Curated Collections:** Shooting, Driving, Action, Stickman, Battle `.io`, Puzzle, Arcade, Adventure, Simulation, Sports, Board & Strategy, and Clicker, plus collections for Chromebook, 3D WebGL, 2-Player, Obby/Parkour, and Sort Puzzles.
- **Fast Edge Delivery on Cloudflare Workers:** Built with Next.js 16 App Router (Turbopack) + `@opennextjs/cloudflare`, `React.cache`, paginated grids, and `wsrv.nl` WebP thumbnail compression with automatic fallback.
- **Responsive Sandbox Player:** Adaptive aspect-ratio scaling (`width / height`), top-frame redirect protection (`sandbox`), Lights Off theater mode, mobile fullscreen fallback, and dual-mode `PlaygamaWrapHost` + `<iframe>` playback.
- **Cross-Device Cloud Save (Supabase):** Optional Email & Google Auth backed by `public.profiles.progress` (`jsonb`) and `public.game_cloud_saves` (`(user_id, game_slug)`) with Row Level Security (RLS), seamlessly syncing guest `localStorage` XP, streaks, and saves.
- **Light & Dark Themes:** Daylight default with instant toggle, GPU-only ambient background motion, and subtle cursor interaction.
- **SEO & Discovery Ready:** XML sitemaps (`/sitemap.xml`, `/collections-sitemap.xml`), `VideoGame` + `BreadcrumbList` + `Organization` JSON-LD, `/robots.txt`, and `/llms.txt`.

---

## Project Structure

```text
arcadia/
├─ .github/workflows/keepalive.yml      # Scheduled Supabase keepalive workflow
├─ docs/                                # GitHub Pages static showcase site
├─ public/                              # Static assets, ads.txt, llms.txt, icons
├─ supabase/                            # Schema & timestamped Postgres/RLS migrations
├─ src/
│  ├─ app/                              # App Router pages, sitemaps & API routes
│  ├─ components/                       # Navbar, HeroSpotlight, GameCard, GamePlayer, etc.
│  ├─ context/                          # AuthContext (Supabase client auth & session sync)
│  └─ lib/                              # queries, gamePage, progress, guidesData, format, stats
├─ next.config.ts
├─ open-next.config.ts
├─ wrangler.jsonc
└─ .env.example
```

---

## Local Development & Deployment

```bash
# 1. Install dependencies
npm ci

# 2. Configure environment variables (copy .env.example -> .env.local & .dev.vars)
cp .env.example .env.local

# 3. Start local dev server
npm run dev

# 4. Type-check & build production bundle
npx tsc --noEmit
npm run build

# 5. Build & deploy for Cloudflare Workers
npm run deploy
```

---

## Official Channels & Policies

- **Website:** [https://arcadiagames.app](https://arcadiagames.app)
- **YouTube:** [@arcadiagamesapp](https://www.youtube.com/@arcadiagamesapp)
- **Instagram:** [@arcadiagames.app](https://www.instagram.com/arcadiagames.app/)
- **About & DMCA:** [https://arcadiagames.app/about](https://arcadiagames.app/about) (`contact@arcadiagames.app`)
- **Privacy & Terms:** [Privacy Policy](https://arcadiagames.app/privacy) · [Terms of Service](https://arcadiagames.app/terms)
