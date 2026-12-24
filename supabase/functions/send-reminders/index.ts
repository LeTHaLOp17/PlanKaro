// Supabase Edge Function: send-reminders
// Run on a 5-minute cron schedule. Sends Telegram reminders with Done / Snooze / Skip
// buttons and follows up every 10 minutes (capped by bot_settings.max_followups).
// Respects sleep hours in user's timezone.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const CRON_SECRET = Deno.env.get('CRON_SECRET') ?? '';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function getLocalHour(timezone: string): number {
  const hourStr = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hour12: false,
    timeZone: timezone,
  }).format(new Date());
  return Number.parseInt(hourStr, 10) % 24;
}

function isSleepTime(hour: number, start: number, end: number): boolean {
  if (start === end) return false;
  return start < end ? hour >= start && hour < end : hour >= start || hour < end;
}

Deno.serve(async (req) => {
  if (CRON_SECRET && req.headers.get('x-cron-secret') !== CRON_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }

  const now = new Date();
  const { data: users } = await supabase
    .from('bot_settings')
    .select('*')
    .not('telegram_chat_id', 'is', null);

  let sent = 0;

  for (const user of users ?? []) {
    const localHour = getLocalHour(user.timezone || 'Asia/Kolkata');
    if (isSleepTime(localHour, user.sleep_start_hour, user.sleep_end_hour)) {
      continue;
    }

    const { data: items } = await supabase
      .from('items')
      .select('*')
      .eq('user_id', user.user_id)
      .eq('status', 'active')
      .is('deleted_at', null)
      .lte('due_at', now.toISOString());

    for (const item of items ?? []) {
      const intervalMs = (user.followup_interval_minutes || 10) * 60 * 1000;
      const maxFollowUps = item.important ? user.max_followups || 3 : 1;

      if (item.followup_count >= maxFollowUps) continue;
      if (item.last_reminded_at) {
        const sinceLast = now.getTime() - new Date(item.last_reminded_at).getTime();
        if (sinceLast < intervalMs) continue;
      }

      const prefix = item.followup_count > 0 ? `🔔 Follow-up #${item.followup_count}` : '⏰ Reminder';
      const doseLine = item.dose ? `\nDose: ${item.dose}` : '';
      const notesLine = item.notes ? `\n${item.notes}` : '';

      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: user.telegram_chat_id,
          text: `${prefix}: ${item.title}${doseLine}${notesLine}`,
          reply_markup: {
            inline_keyboard: [
              [
                { text: '✅ Done', callback_data: `done:${item.id}` },
                { text: '⏰ Snooze 10m', callback_data: `snooze:${item.id}` },
                { text: '⏭ Skip', callback_data: `skip:${item.id}` },
              ],
            ],
          },
        }),
      });

      if (res.ok) {
        sent += 1;
        await supabase
          .from('items')
          .update({
            followup_count: item.followup_count + 1,
            last_reminded_at: now.toISOString(),
          })
          .eq('id', item.id);
      }
    }
  }

  return new Response(JSON.stringify({ sent }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
