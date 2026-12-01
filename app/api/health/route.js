import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// Uptime check: answers 200 only when the app and the database are both up.
export async function GET() {
  const version = process.env.VERCEL_GIT_COMMIT_SHA || process.env.NEXT_PUBLIC_APP_VERSION || 'dev';
  const { error } = await createAdminClient().from('profiles').select('id').limit(1);
  if (error) return Response.json({ ok: false, version }, { status: 503 });
  return Response.json({ ok: true, version });
}
