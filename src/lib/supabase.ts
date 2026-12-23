import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type StorageDriverPreference = 'local' | 'supabase';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawPublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
const rawDriver = ((import.meta.env.VITE_STORAGE_DRIVER as string | undefined) ?? 'local')
  .trim()
  .toLowerCase();

export const SUPABASE_KEY = rawPublishableKey || rawAnonKey;
export const SUPABASE_URL = rawUrl;
export const STORAGE_DRIVER_PREFERENCE: StorageDriverPreference =
  rawDriver === 'supabase' ? 'supabase' : 'local';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_KEY &&
    !SUPABASE_URL.includes('your-project-ref') &&
    !SUPABASE_KEY.includes('your_key_here') &&
    !SUPABASE_KEY.includes('your-legacy-anon-key')
);

export const isCloudDriverEnabled = STORAGE_DRIVER_PREFERENCE === 'supabase' && isSupabaseConfigured;

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a singleton Supabase client when credentials are configured,
 * or `null` in local/offline mode so Phase 1 continues working with 0 errors.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
