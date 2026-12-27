/**
 * Lightweight Telegram Bot helper (zero dependencies).
 * Bot token & chat ID stay strictly in this device's localStorage — never committed.
 */

const TG_KEY = 'plankaro_telegram_cfg_v1';

export interface TelegramConfig {
  botToken: string;
  chatId: string;
}

export function getTelegramConfig(): TelegramConfig {
  try {
    const raw = localStorage.getItem(TG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TelegramConfig>;
      return {
        botToken: (parsed.botToken ?? '').trim(),
        chatId: (parsed.chatId ?? '').trim(),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { botToken: '', chatId: '' };
}

export function saveTelegramConfig(cfg: TelegramConfig): void {
  try {
    localStorage.setItem(
      TG_KEY,
      JSON.stringify({
        botToken: cfg.botToken.trim(),
        chatId: cfg.chatId.trim(),
      }),
    );
  } catch {
    // ignore storage errors
  }
}

export function isTelegramReady(): boolean {
  const { botToken, chatId } = getTelegramConfig();
  return Boolean(botToken && chatId);
}

export async function sendTelegramMessage(
  text: string,
  override?: Partial<TelegramConfig>,
): Promise<{ ok: boolean; error?: string }> {
  const saved = getTelegramConfig();
  const botToken = (override?.botToken ?? saved.botToken).trim();
  const chatId = (override?.chatId ?? saved.chatId).trim();

  if (!botToken || !chatId) {
    return { ok: false, error: 'Add your Bot Token and numeric Chat ID in Settings first.' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.description || `Telegram error (${res.status})` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error reaching Telegram API.' };
  }
}
