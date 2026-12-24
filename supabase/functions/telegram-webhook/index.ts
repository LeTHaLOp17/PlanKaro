// Supabase Edge Function: telegram-webhook
// Receives Telegram Bot updates (Done/Snooze/Skip button taps + forwarded Reels/notes)
// Secrets required:
//   TELEGRAM_BOT_TOKEN
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function tg(method: string, body: Record<string, unknown>) {
  await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function extractFirstUrl(text: string): string | undefined {
  const match = text.match(/https?:\/\/\S+/i);
  return match?.[0];
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const update = await req.json();

  // 1. Handle inline keyboard button taps: done:<id> | snooze:<id> | skip:<id>
  if (update.callback_query) {
    const cb = update.callback_query;
    const chatId = cb.message?.chat?.id;
    const [action, itemId] = String(cb.data ?? '').split(':');

    if (itemId && (action === 'done' || action === 'snooze' || action === 'skip')) {
      const { data: item } = await supabase
        .from('items')
        .select('*')
        .eq('id', itemId)
        .single();

      if (item) {
        if (action === 'done') {
          await supabase
            .from('items')
            .update({ status: 'done', followup_count: 0 })
            .eq('id', itemId);
          await supabase.from('completions').upsert({
            user_id: item.user_id,
            item_id: item.id,
            scheduled_for: item.due_at,
            action: 'done',
          });
          await tg('answerCallbackQuery', { callback_query_id: cb.id, text: 'Marked Done!' });
          await tg('editMessageText', {
            chat_id: chatId,
            message_id: cb.message.message_id,
            text: `✅ Done: ${item.title}`,
          });
        } else if (action === 'snooze') {
          const newDue = new Date(Date.now() + 10 * 60 * 1000).toISOString();
          await supabase
            .from('items')
            .update({ due_at: newDue, followup_count: 0 })
            .eq('id', itemId);
          await tg('answerCallbackQuery', { callback_query_id: cb.id, text: 'Snoozed 10 min' });
          await tg('editMessageText', {
            chat_id: chatId,
            message_id: cb.message.message_id,
            text: `⏰ Snoozed 10 min: ${item.title}`,
          });
        } else {
          await supabase
            .from('items')
            .update({ status: 'skipped', followup_count: 0 })
            .eq('id', itemId);
          await tg('answerCallbackQuery', { callback_query_id: cb.id, text: 'Skipped' });
          await tg('editMessageText', {
            chat_id: chatId,
            message_id: cb.message.message_id,
            text: `⏭ Skipped: ${item.title}`,
          });
        }
      }
    }
    return new Response('ok');
  }

  // 2. Handle messages forwarded to the bot (Reels links, notes, ideas, commands)
  const msg = update.message;
  if (!msg) return new Response('ok');

  const chatId: number = msg.chat.id;
  const text: string = (msg.text || msg.caption || '').trim();

  if (text === '/start') {
    await tg('sendMessage', {
      chat_id: chatId,
      text:
        `👋 PlanKaro Bot connected!\n\n` +
        `Your chat_id: \`${chatId}\`\n` +
        `Save this in Supabase \`bot_settings.telegram_chat_id\`.\n\n` +
        `Forward any Reel link, LinkedIn idea, or note here and it goes straight into your PlanKaro Inbox.`,
      parse_mode: 'Markdown',
    });
    return new Response('ok');
  }

  const { data: botUser } = await supabase
    .from('bot_settings')
    .select('user_id')
    .eq('telegram_chat_id', chatId)
    .single();

  if (!botUser) {
    await tg('sendMessage', {
      chat_id: chatId,
      text: `Link your chat_id first in Supabase bot_settings: ${chatId}`,
    });
    return new Response('ok');
  }

  if (text) {
    const url = extractFirstUrl(text);
    const isReel = url?.includes('instagram.com') || text.toLowerCase().includes('reel');

    await supabase.from('captures').upsert(
      {
        user_id: botUser.user_id,
        source: isReel ? 'reel' : 'telegram',
        source_message_id: String(msg.message_id),
        text,
        url: url ?? null,
        suggested_type: text.toLowerCase().includes('linkedin') ? 'linkedin' : 'task',
        status: 'inbox',
      },
      { onConflict: 'user_id,source,source_message_id' },
    );

    await tg('sendMessage', {
      chat_id: chatId,
      text: isReel
        ? '🎬 Reel saved to PlanKaro Inbox! Add a 1-line note if needed ("isme kya karna hai?").'
        : '📥 Saved to PlanKaro Inbox!',
    });
  }

  return new Response('ok');
});
