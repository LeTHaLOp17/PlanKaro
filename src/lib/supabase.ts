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

export async function pushCloudState(data: PlanKaroData): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };

  const cfg = getSupabaseConfig();
  const { data: userRes } = await client.auth.getUser();
  const userId = userRes.user?.id ?? null;
  const rowId = userId ?? `workspace:${cfg.workspaceId}`;

  const { error } = await client.from('plankaro_states').upsert(
    {
      id: rowId,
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

  const cfg = getSupabaseConfig();
  const { data: userRes } = await client.auth.getUser();
  const userId = userRes.user?.id ?? null;
  const rowId = userId ?? `workspace:${cfg.workspaceId}`;

  const { data, error } = await client
    .from('plankaro_states')
    .select('data, updated_at')
    .eq('id', rowId)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data?.data) return { ok: true };
  return {
    ok: true,
    data: data.data as PlanKaroData,
    updatedAt: data.updated_at as string,
  };
}
