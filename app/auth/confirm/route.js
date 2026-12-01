import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Handles the links in Supabase auth emails (confirm sign-up, magic link, password reset).
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/app';
  const dest = next.startsWith('/') && !next.startsWith('//') ? next : '/app';

  const supabase = await createClient();
  let error = new Error('Missing token');
  if (tokenHash && type) ({ error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash }));
  else if (code) ({ error } = await supabase.auth.exchangeCodeForSession(code));

  if (error) return NextResponse.redirect(new URL('/login?error=link', origin));
  const target = type === 'recovery' ? '/reset-password' : dest;
  return NextResponse.redirect(new URL(type === 'signup' ? target + (target.includes('?') ? '&' : '?') + 'confirmed=1' : target, origin));
}
