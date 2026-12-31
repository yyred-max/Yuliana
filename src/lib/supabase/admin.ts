import { createClient } from '@supabase/supabase-js';
import { getSupabasePublicEnv, isSupabaseConfigured } from './config';

export function createServiceRoleClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !isSupabaseConfigured() ||
    !serviceKey ||
    serviceKey.includes('YOUR_SUPABASE_SERVICE_ROLE_KEY')
  ) {
    return null;
  }
  const { url } = getSupabasePublicEnv();
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
