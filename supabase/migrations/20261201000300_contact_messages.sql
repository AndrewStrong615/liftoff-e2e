-- Messages from the /contact page. Written and read only by the server (service role).
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text check (email is null or char_length(email) <= 254),
  message text not null check (char_length(message) between 1 and 5000),
  source text not null default 'contact' check (char_length(source) <= 40),
  app_version text check (app_version is null or char_length(app_version) <= 40),
  created_at timestamptz not null default now()
);
create index contact_messages_created_at_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;
-- No policies and no grants for anon or authenticated: only the service role can read or write.
revoke all on public.contact_messages from anon, authenticated;
grant select, insert, update, delete on public.contact_messages to service_role;
