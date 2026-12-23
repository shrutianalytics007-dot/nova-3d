import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_REF') &&
    supabaseUrl.startsWith('https://'),
);

if (!isSupabaseConfigured) {
  console.warn(
    '[NOVA Supabase] Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable live database & auth.',
  );
}

/**
 * Shared Supabase client for NOVA Atelier.
 * Uses Vite env vars: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
