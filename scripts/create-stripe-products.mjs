// Creates Habit Hub's Stripe test-mode product, price, portal configuration and webhook endpoint.
// Idempotent: it finds its own objects by lookup key / metadata and never touches anything else in the (shared) account.
//
//   STRIPE_SECRET_KEY=sk_test_... node scripts/create-stripe-products.mjs https://habit-hub-plum.vercel.app
//
// Prints ids only. A new webhook's signing secret is written to the file named by WEBHOOK_SECRET_FILE (if set).
import { writeFileSync } from 'node:fs';
import Stripe from 'stripe';

const siteUrl = (process.argv[2] || '').replace(/\/$/, '');
if (!siteUrl) throw new Error('Pass the live URL as the first argument');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
if ((await stripe.balance.retrieve()).livemode) throw new Error('This is a live-mode key: refusing to run');
const APP = { app: 'habit-hub' };
const LOOKUP_KEY = 'habit_hub_pro_monthly';

const found = await stripe.products.search({ query: "metadata['app']:'habit-hub' AND active:'true'" });
const product =
  found.data.find((p) => p.name === 'Habit Hub Pro') ||
  (await stripe.products.create({ name: 'Habit Hub Pro', description: 'Unlimited habits', metadata: APP }));
console.log('product', product.id);

const prices = await stripe.prices.list({ lookup_keys: [LOOKUP_KEY], active: true });
const price =
  prices.data[0] ||
  (await stripe.prices.create({
    product: product.id,
    currency: 'usd',
    unit_amount: 500,
    recurring: { interval: 'month' },
    lookup_key: LOOKUP_KEY,
    metadata: APP,
  }));
console.log('price', price.id, price.unit_amount, price.recurring.interval);

const configs = await stripe.billingPortal.configurations.list({ limit: 100 });
const config =
  configs.data.find((c) => c.metadata?.app === 'habit-hub') ||
  (await stripe.billingPortal.configurations.create({
    business_profile: { headline: 'Manage your Habit Hub Pro subscription' },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: 'at_period_end' },
    },
    metadata: APP,
  }));
console.log('portal_configuration', config.id);

const url = `${siteUrl}/api/stripe/webhook`;
const hooks = await stripe.webhookEndpoints.list({ limit: 100 });
let hook = hooks.data.find((h) => h.url === url);
if (!hook) {
  hook = await stripe.webhookEndpoints.create({
    url,
    description: 'Habit Hub',
    enabled_events: ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'],
    metadata: APP,
  });
  if (process.env.WEBHOOK_SECRET_FILE) writeFileSync(process.env.WEBHOOK_SECRET_FILE, hook.secret, { mode: 0o600 });
  console.log('webhook (new, secret saved to file)', hook.id);
} else console.log('webhook (exists)', hook.id);
