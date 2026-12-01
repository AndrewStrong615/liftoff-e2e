-- Anyone (signed in or not) can send a message; only the service role can read them.
grant insert on public.contact_messages to anon, authenticated;

create policy "contact_messages: anyone can insert" on public.contact_messages
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
-- No select, update or delete policy or grant for anon/authenticated: reads are service-role only.
