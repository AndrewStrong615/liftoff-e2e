-- The server (service role) reads and writes these tables from API routes and the payments webhook.
grant select, insert, update, delete on public.profiles, public.habits, public.checkins, public.subscriptions, public.email_signups to service_role;
