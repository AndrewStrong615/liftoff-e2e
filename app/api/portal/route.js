import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStripe } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

// Opens the Stripe customer portal (update card, see invoices, cancel) for the signed-in user.
export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in first' }, { status: 401 });

  const { data: sub, error } = await createAdminClient()
    .from('subscriptions')
    .select('provider_customer_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) return Response.json({ error: 'Could not open billing' }, { status: 500 });
  if (!sub?.provider_customer_id) return Response.json({ error: 'No subscription to manage' }, { status: 404 });

  const session = await getStripe().billingPortal.sessions.create({
    customer: sub.provider_customer_id,
    return_url: `${new URL(request.url).origin}/app`,
    ...(process.env.STRIPE_PORTAL_CONFIGURATION ? { configuration: process.env.STRIPE_PORTAL_CONFIGURATION } : {}),
  });
  return Response.json({ url: session.url });
}
