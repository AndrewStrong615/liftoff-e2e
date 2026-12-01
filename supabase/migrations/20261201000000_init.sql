-- Habit Hub schema. Every table has row-level security.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  activated_at timestamptz
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  created_at timestamptz not null default now()
);
create index habits_user_id_idx on public.habits (user_id);

create table public.checkins (
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (habit_id, day)
);
create index checkins_user_id_idx on public.checkins (user_id);

-- Written only by the server (service role) from the payments webhook.
create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free',
  status text not null default 'inactive',
  provider text,
  provider_customer_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- Landing page email capture. Written only by the server (service role).
create table public.email_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254),
  consent boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.checkins enable row level security;
alter table public.subscriptions enable row level security;
alter table public.email_signups enable row level security;

create policy "profiles: read own" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles: update own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "habits: read own" on public.habits for select to authenticated using (auth.uid() = user_id);
create policy "habits: insert own" on public.habits for insert to authenticated with check (auth.uid() = user_id);
create policy "habits: update own" on public.habits for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits: delete own" on public.habits for delete to authenticated using (auth.uid() = user_id);

create policy "checkins: read own" on public.checkins for select to authenticated using (auth.uid() = user_id);
create policy "checkins: insert own" on public.checkins for insert to authenticated
  with check (auth.uid() = user_id and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid()));
create policy "checkins: delete own" on public.checkins for delete to authenticated using (auth.uid() = user_id);

create policy "subscriptions: read own" on public.subscriptions for select to authenticated using (auth.uid() = user_id);
-- email_signups: no policies, so only the service role can touch it.

-- A profile row for every new user.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Free plan: 3 habits. Pro (active subscription) is unlimited. Enforced here, not only in the UI.
create function public.enforce_habit_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  pro boolean;
  n int;
begin
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = new.user_id and s.plan = 'pro' and s.status in ('active', 'trialing')
  ) into pro;
  if pro then return new; end if;
  select count(*) into n from public.habits where user_id = new.user_id;
  if n >= 3 then
    raise exception 'Free plan is limited to 3 habits' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger habits_limit before insert on public.habits
  for each row execute function public.enforce_habit_limit();

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.enforce_habit_limit() from public, anon, authenticated;
