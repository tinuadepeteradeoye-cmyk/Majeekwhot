create type public.player_account_status as enum (
  'active',
  'suspended',
  'closed'
);

create type public.player_platform as enum (
  'web',
  'android',
  'ios'
);

create table public.player_profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  username text not null unique
    check (username ~ '^[a-z0-9][a-z0-9_]{2,19}$'),
  display_name text not null
    check (
      char_length(display_name) between 2 and 40
      and display_name = btrim(display_name)
    ),
  account_status public.player_account_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.platform_accounts (
  user_id uuid primary key references auth.users (id) on delete restrict,
  platform public.player_platform not null default 'web',
  created_at timestamptz not null default now()
);

create function public.set_player_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger player_profiles_set_updated_at
  before update on public.player_profiles
  for each row execute function public.set_player_profile_updated_at();

create function public.handle_new_player()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_name text;
  safe_display_name text;
begin
  requested_name := btrim(
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      split_part(coalesce(new.email, ''), '@', 1),
      ''
    )
  );
  safe_display_name := case
    when char_length(requested_name) between 2 and 40 then requested_name
    else 'Player'
  end;

  insert into public.player_profiles (id, username, display_name)
  values (
    new.id,
    'player_' || substr(replace(new.id::text, '-', ''), 1, 12),
    safe_display_name
  );

  insert into public.platform_accounts (user_id, platform)
  values (new.id, 'web');

  return new;
end;
$$;

revoke all on function public.handle_new_player() from public, anon, authenticated;

create trigger on_auth_user_created_player
  after insert on auth.users
  for each row execute function public.handle_new_player();

alter table public.player_profiles enable row level security;
alter table public.platform_accounts enable row level security;

revoke all on table public.player_profiles, public.platform_accounts
from anon, authenticated;

grant select, update on table public.player_profiles to authenticated;
grant select on table public.platform_accounts to authenticated;

create policy "Players can read their own profile"
  on public.player_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Active players can update profile details"
  on public.player_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id and account_status = 'active')
  with check ((select auth.uid()) = id and account_status = 'active');

create policy "Players can read their own platform accounts"
  on public.platform_accounts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

comment on table public.player_profiles is
  'Private player profile; rows are readable and editable only by the owning authenticated player.';
comment on table public.platform_accounts is
  'Platform identity records. New web registrations create an independent canonical player identity.';
