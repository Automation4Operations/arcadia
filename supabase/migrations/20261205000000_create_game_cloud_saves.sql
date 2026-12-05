-- Migration: Create game_cloud_saves table for per-game JSON cloud saves (PlaygamaWrapHost & Arcadia)
create table if not exists public.game_cloud_saves (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_slug text not null,
  save_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, game_slug)
);

alter table public.game_cloud_saves enable row level security;

drop policy if exists "Users can read own cloud saves" on public.game_cloud_saves;
create policy "Users can read own cloud saves"
  on public.game_cloud_saves for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own cloud saves" on public.game_cloud_saves;
create policy "Users can insert own cloud saves"
  on public.game_cloud_saves for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own cloud saves" on public.game_cloud_saves;
create policy "Users can update own cloud saves"
  on public.game_cloud_saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
