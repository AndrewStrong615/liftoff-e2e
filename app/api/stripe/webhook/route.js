import * as Sentry from '@sentry/nextjs';
import { createAdminClient } from '@/lib/supabase/admin';
import { trackServer } from '@/lib/analytics-server';
import { getStripe, PRO_PRICE_LOOKUP_KEY } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

const HANDLED = new Set([
  'checkout.session.completed',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
]);

// Stripe tells us about purchases and cancellations here. The body is verified with the signing secret.
// On any failure we answer 500 so Stripe retries. Every handler re-reads the subscription from Stripe and
// upserts it, so a retried or out-of-order event gives the same result.
export async function POST(request) {
  const stripe = getStripe();
  const signature = request.headers.get('stripe-signature');
  const raw = await request.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(raw, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return Response.json({ error: 'Invalid signature' }, { status: 400 });
  }
  if (!HANDLED.has(event.type)) return Response.json({ received: true });

  try {
    const object = event.data.object;
    const subscriptionId = event.type === 'checkout.session.completed' ? object.subscription : object.id;
    if (event.type === 'checkout.session.completed' && (object.mode !== 'subscription' || !subscriptionId)) {
      return Response.json({ received: true });
    }
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    // This Stripe account is shared: events about other apps' subscriptions are not ours to handle.
    if (!subscription.items.data.some((item) => item.price.lookup_key === PRO_PRICE_LOOKUP_KEY)) {
      return Response.json({ received: true });
    }
    await recordSubscription(subscription, object.client_reference_id);
    return Response.json({ received: true });
  } catch (error) {
    Sentry.captureException(error, { extra: { eventId: event.id, eventType: event.type } });
    return Response.json({ error: 'Could not process the event' }, { status: 500 });
  }
}

async function recordSubscription(subscription, userIdHint) {
  const admin = createAdminClient();
  const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
  let userId = subscription.metadata?.user_id || userIdHint;
  if (!userId) {
    const { data, error } = await admin.from('subscriptions').select('user_id').eq('provider_customer_id', customerId).maybeSingle();
    if (error) throw error;
    userId = data?.user_id;
  }
  if (!userId) throw new Error(`No Habit Hub user for Stripe subscription ${subscription.id}`);

  const live = ['active', 'trialing'].includes(subscription.status);
  const { data: before, error: readError } = await admin.from('subscriptions').select('plan').eq('user_id', userId).maybeSingle();
  if (readError) throw readError;
  const periodEnd = subscription.items?.data?.[0]?.current_period_end ?? subscription.current_period_end;
  const { error } = await admin.from('subscriptions').upsert({
    user_id: userId,
    plan: live ? 'pro' : 'free',
    status: subscription.status,
    provider: 'stripe',
    provider_customer_id: customerId,
    provider_subscription_id: subscription.id,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;

  // Pro unlocked for the first time (the user was not Pro before this event).
  if (live && before?.plan !== 'pro') {
    const price = subscription.items?.data?.[0]?.price;
    try {
      await trackServer(
        userId,
        'upgraded_to_pro',
        {
          plan: 'pro',
          price: price?.unit_amount != null ? price.unit_amount / 100 : undefined,
          currency: price?.currency,
          interval: price?.recurring?.interval,
        },
        subscription.id,
      );
    } catch (e) {
      Sentry.captureException(e, { extra: { subscriptionId: subscription.id } });
    }
  }
}
