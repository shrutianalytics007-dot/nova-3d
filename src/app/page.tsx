import { createServerSupabase } from '@/lib/supabase/server';
import { OrbitalTerminalClient } from '@/components/OrbitalTerminalClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let userId: string | null = null;
  let userEmail: string | null = null;

  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
    userEmail = user?.email ?? null;
  } catch {
    // Allow unauthenticated orbital preview if Supabase env is incomplete
  }

  return <OrbitalTerminalClient userId={userId} userEmail={userEmail} />;
}
