import { createClient } from '@supabase/supabase-js';

const sanitizeUrl = (url) =>
  String(url || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');

export const SUPABASE_URL = sanitizeUrl(
  import.meta.env.VITE_SUPABASE_URL || 'https://jqrwwzvbvqrhaubvevnq.supabase.co'
);

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_a70n6FQIBWoLvPAJmh3wbQ_B97pczXj';

// Fallback key jika karakter ke-18 merupakan huruf 'O' kapital dari konfigurasi awal
const FALLBACK_ANON_KEY = 'sb_publishable_a7On6FQIBWoLvPAJmh3wbQ_B97pczXj';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const fallbackSupabase = createClient(SUPABASE_URL, FALLBACK_ANON_KEY);

let activeClient = supabase;

const isApiKeyAuthError = (error) => {
  if (!error) return false;
  const msg = String(error.message || error.hint || '').toLowerCase();
  return (
    msg.includes('invalid api key') ||
    msg.includes('apikey') ||
    msg.includes('jwt') ||
    error.code === 'PGRST301'
  );
};

/**
 * Menjalankan operasi Supabase dan otomatis beralih ke fallback publishable key
 * apabila terjadi perbedaan karakter 0/O pada API key.
 */
export async function runSupabaseQuery(queryFn) {
  const firstResult = await queryFn(activeClient);
  if (
    firstResult?.error &&
    activeClient === supabase &&
    SUPABASE_ANON_KEY !== FALLBACK_ANON_KEY &&
    isApiKeyAuthError(firstResult.error)
  ) {
    const retryResult = await queryFn(fallbackSupabase);
    if (!retryResult?.error) {
      activeClient = fallbackSupabase;
    }
    return retryResult;
  }
  return firstResult;
}
