import { createServerSupabaseClient } from './supabase/server';

export interface AdminSessionResult {
  isAdmin: boolean;
  email: string | null;
}

export async function getAdminSession(): Promise<AdminSessionResult> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { isAdmin: false, email: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { isAdmin: false, email: null };
  }

  const envAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (envAdmin && user.email.toLowerCase() === envAdmin) {
    return { isAdmin: true, email: user.email };
  }

  // Cek lewat RPC is_admin() di database Supabase (tabel admin_users)
  const { data: rpcIsAdmin, error } = await supabase.rpc('is_admin');
  if (!error && rpcIsAdmin === true) {
    return { isAdmin: true, email: user.email };
  }

  return { isAdmin: false, email: user.email };
}
