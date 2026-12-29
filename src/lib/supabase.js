// Supabase client for accounts. The URL and publishable key are public by design; they come from
// Vercel env vars (VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY). Without them, accounts are off
// and everything stays in this browser like before.
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && key ? createClient(url, key, { auth: { flowType: "implicit", detectSessionInUrl: true, persistSession: true } }) : null;
export const accountsOn = !!supabase;

// One row per user in public.user_state: the same object the app keeps in localStorage.
export async function loadRemote(userId) {
  const { data, error } = await supabase.from("user_state").select("data").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data?.data || null;
}

export async function saveRemote(userId, state) {
  const { error } = await supabase.from("user_state").upsert({ user_id: userId, data: state, updated_at: new Date().toISOString() });
  if (error) throw error;
}
