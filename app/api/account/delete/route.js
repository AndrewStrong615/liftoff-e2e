import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

// Deletes the signed-in user. Their habits, check-ins, profile and subscription row go with it (on delete cascade).
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: 'Could not delete the account' }, { status: 500 });

  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
