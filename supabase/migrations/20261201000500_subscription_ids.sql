-- Stripe subscription id, so webhook events can find the row and be replayed safely.
alter table public.subscriptions add column provider_subscription_id text;
create index subscriptions_customer_idx on public.subscriptions (provider_customer_id);
