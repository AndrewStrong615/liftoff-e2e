import Stripe from 'stripe';

export const PRO_PRICE_LOOKUP_KEY = 'habit_hub_pro_monthly';

let client;
// Server only.
export function getStripe() {
  client ||= new Stripe(process.env.STRIPE_SECRET_KEY, { maxNetworkRetries: 2, timeout: 10_000 });
  return client;
}
