-- Table privileges for the API roles. Row-level security still decides which rows each user can touch.
revoke all on public.profiles, public.habits, public.checkins, public.subscriptions, public.email_signups from anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.habits to authenticated;
grant select, insert, delete on public.checkins to authenticated;
grant select on public.subscriptions to authenticated;
-- email_signups: no grants, only the service role writes it.
