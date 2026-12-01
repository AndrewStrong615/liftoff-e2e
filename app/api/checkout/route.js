import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStripe, PRO_PRICE_LOOKUP_KEY } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

// Starts a Stripe Checkout session for Habit Hub Pro. Only signed-in users can upgrade.
export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in to upgrade' }, { status: 401 });

  const { data: sub, error } = await createAdminClient()
    .from('subscriptions')
    .select('plan, status, provider_customer_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) return Response.json({ error: 'Could not start checkout' }, { status: 500 });
  if (sub?.plan === 'pro' && ['active', 'trialing'].includes(sub.status)) {
    return Response.json({ error: 'You already have Pro' }, { status: 409 });
  }

  const stripe = getStripe();
  const prices = await stripe.prices.list({ lookup_keys: [PRO_PRICE_LOOKUP_KEY], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) return Response.json({ error: 'Pro is not available right now' }, { status: 503 });

  const origin = new URL(request.url).origin;
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    // Card only: Pro is a simple card subscription, and the shared account's other methods (Klarna, Cash App…) don't fit it.
    payment_method_types: ['card'],
    line_items: [{ price: price.id, quantity: 1 }],
    client_reference_id: user.id,
    ...(sub?.provider_customer_id ? { customer: sub.provider_customer_id } : { customer_email: user.email }),
    subscription_data: { metadata: { user_id: user.id } },
    metadata: { user_id: user.id },
    success_url: `${origin}/app?upgraded=1`,
    cancel_url: `${origin}/pricing`,
  });
  return Response.json({ url: session.url });
}
