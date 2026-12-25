import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PlanKaroData } from '../types';

const CONFIG_KEY = 'plankaro_supabase_config_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  workspaceId: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseConfig(): SupabaseConfig {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      return {
        url: (parsed.url?.trim() || envUrl).replace(/\/+$/, ''),
        anonKey: parsed.anonKey?.trim() || envKey,
        workspaceId: parsed.workspaceId?.trim() || 'default',
      };
    }
  } catch {
    // ignore invalid localStorage
  }
  return {
    url: envUrl.replace(/\/+$/, ''),
    anonKey: envKey,
    workspaceId: 'default',
  };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  const clean: SupabaseConfig = {
    url: config.url.trim().replace(/\/+$/, ''),
    anonKey: config.anonKey.trim(),
    workspaceId: config.workspaceId.trim() || 'default',
  };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
  cachedClient = null;
  cachedKey = '';
}

export function isSupabaseConfigured(): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(cfg.url && cfg.anonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;
  const sig = `${cfg.url}|${cfg.anonKey}`;
  if (cachedClient && cachedKey === sig) return cachedClient;
  cachedClient = createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  cachedKey = sig;
  return cachedClient;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  name: string,
  displayName?: string,
): Promise<{
  ok: boolean;
  email?: string;
  name?: string;
  displayName?: string;
  needsConfirm?: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase is not configured yet. Add keys in .env.local.' };

  const fullName = name.trim() || email.split('@')[0];
  const shownName = (displayName ?? '').trim() || fullName.split(' ')[0];

  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName, display_name: shownName } },
  });
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    email: data.user?.email ?? email.trim(),
    name: fullName,
    displayName: shownName,
    needsConfirm: Boolean(data.user && !data.session),
  };
}

export async function verifyEmailOtp(
  email: string,
  token: string,
): Promise<{ ok: boolean; email?: string; name?: string; displayName?: string; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase is not configured yet.' };

  const { data, error } = await client.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
    type: 'signup',
  });
  if (error) return { ok: false, error: error.message };
  const metaName = (data.user?.user_metadata?.full_name as string | undefined)?.trim();
  const metaDisplay = (data.user?.user_metadata?.display_name as string | undefined)?.trim();
  const fallback = email.split('@')[0] || 'Friend';
  return {
    ok: true,
    email: data.user?.email ?? email.trim(),
    name: metaName || fallback,
    displayName: metaDisplay || metaName?.split(' ')[0] || fallback,
  };
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<{ ok: boolean; email?: string; name?: string; displayName?: string; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase is not configured yet. Add keys in .env.local.' };

  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { ok: false, error: error.message };
  const metaName = (data.user?.user_metadata?.full_name as string | undefined)?.trim();
  const metaDisplay = (data.user?.user_metadata?.display_name as string | undefined)?.trim();
  const fallback = email.split('@')[0] || 'Friend';
  return {
    ok: true,
    email: data.user?.email ?? email.trim(),
    name: metaName || fallback,
    displayName: metaDisplay || metaName?.split(' ')[0] || fallback,
  };
}

export async function updateCloudProfile(
  name: string,
  displayName: string,
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: true };
  const { data: userRes } = await client.auth.getUser();
  if (!userRes.user) return { ok: true };
  const { error } = await client.auth.updateUser({
    data: { full_name: name.trim(), display_name: displayName.trim() },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signOutCloud(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function deleteCloudState(): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: true };
  const { data: userRes } = await client.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) return { ok: true };
  const { error } = await client.from('plankaro_states').delete().eq('user_id', userId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function pushCloudState(data: PlanKaroData): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };

  const { data: userRes } = await client.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) {
    return { ok: false, error: 'Sign in required for secure cloud sync' };
  }

  const { error } = await client.from('plankaro_states').upsert(
    {
      id: userId,
      user_id: userId,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  );

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function pullCloudState(): Promise<{
  ok: boolean;
  data?: PlanKaroData;
  updatedAt?: string;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };

  const { data: userRes } = await client.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) {
    return { ok: false, error: 'Sign in required for secure cloud sync' };
  }

  const { data, error } = await client
    .from('plankaro_states')
    .select('data, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data?.data) return { ok: true };
  return {
    ok: true,
    data: data.data as PlanKaroData,
    updatedAt: data.updated_at as string,
  };
}
