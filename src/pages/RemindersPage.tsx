import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  Cake,
  CalendarClock,
  Check,
  Pause,
  Pill,
  Play,
  Plus,
  Send,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { ShareCardModal, type ShareCardPayload } from '../components/ShareCardModal';
import { sendTelegramMessage } from '../lib/telegram';
import type { BirthdayEntry, PlannerItem, TabKey } from '../types';

type RemKind = 'medicine' | 'event' | 'birthday' | 'custom';

export interface TelegramReminder {
  id: string;
  title: string;
  kind: RemKind;
  time: string; // HH:MM
  repeat: 'daily' | 'once' | 'yearly';
  nagUntilReply: boolean;
  active: boolean;
  dateHint?: string;
}

const STORAGE_KEY = 'plankaro_telegram_reminders_v1';

const KIND_META: Record<
  RemKind,
  { label: string; emoji: string; color: string; soft: string; Icon: typeof Pill }
> = {
  medicine: { label: 'Medicine', emoji: '💊', color: '#0e9f6e', soft: '#e0f6ec', Icon: Pill },
  event: { label: 'Event Reg', emoji: '🎟️', color: '#3451e8', soft: '#e8ecff', Icon: Ticket },
  birthday: { label: 'Birthday', emoji: '🎂', color: '#e5486a', soft: '#ffe8ee', Icon: Cake },
  custom: { label: 'Custom', emoji: '🔔', color: '#7c5cff', soft: '#efeaff', Icon: BellRing },
};

const SEED_REMINDERS: TelegramReminder[] = [];

function loadReminders(): TelegramReminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TelegramReminder[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_REMINDERS;
}

function saveReminders(list: TelegramReminder[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function RemindersPage({
  items,
  birthdays,
  telegramChatId,
  onNavigate,
}: {
  items: PlannerItem[];
  birthdays: BirthdayEntry[];
  telegramChatId?: string;
  onNavigate: (tab: TabKey) => void;
}) {
  const [reminders, setReminders] = useState<TelegramReminder[]>(loadReminders);
  const [filter, setFilter] = useState<'all' | RemKind>('all');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<RemKind>('medicine');
  const [time, setTime] = useState('09:00');
  const [dateHint, setDateHint] = useState('');
  const [repeat, setRepeat] = useState<'daily' | 'once' | 'yearly'>('daily');
  const [nag, setNag] = useState(true);
  const [toast, setToast] = useState('');
  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const commit = (next: TelegramReminder[]) => {
    setReminders(next);
    saveReminders(next);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: TelegramReminder = {
      id: crypto.randomUUID(),
      title: title.trim(),
      kind,
      time,
      repeat,
      nagUntilReply: nag,
      active: true,
      dateHint: dateHint || undefined,
    };
    commit([item, ...reminders]);
    setTitle('');
    setDateHint('');
    showToast(
      `${KIND_META[kind].emoji} Reminder scheduled${dateHint ? ` for ${dateHint}` : ''} at ${time}!`,
    );
  };

  const handleAutoScheduleBirthdays = () => {
    const existingTitles = new Set(reminders.map((r) => r.title.toLowerCase()));
    const toAdd: TelegramReminder[] = birthdays
      .filter((b) => !existingTitles.has(`${b.name}'s birthday wish`.toLowerCase()))
      .map((b) => ({
        id: `bday-rem-${b.id}`,
        title: `${b.name}'s birthday wish`,
        kind: 'birthday' as const,
        time: '09:00',
        repeat: 'yearly' as const,
        nagUntilReply: false,
        active: true,
        dateHint: b.date,
      }));
    if (toAdd.length === 0) {
      showToast('All birthdays are already auto-scheduled! 🎂');
      return;
    }
    commit([...toAdd, ...reminders]);
    showToast(`Auto-scheduled ${toAdd.length} birthday reminder(s) at 09:00 AM! 🎂`);
  };

  const toggleActive = (id: string) => {
    commit(reminders.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  };

  const remove = (id: string) => {
    commit(reminders.filter((r) => r.id !== id));
  };

  const pendingRegistrations = useMemo(
    () =>
      items.filter(
        (i) => !i.deletedAt && i.status === 'active' && i.type === 'registration' && !i.registrationDone,
      ),
    [items],
  );

  // Merge live Birthdays (from Family) & pending Event Registrations (from Events) automatically!
  const syncedReminders = useMemo< (TelegramReminder & { autoSource?: string })[] >(() => {
    const manualTitles = new Set(reminders.map((r) => r.title.toLowerCase()));
    const liveBirthdays: (TelegramReminder & { autoSource: string })[] = birthdays
      .filter((b) => !manualTitles.has(`${b.name}'s birthday wish`.toLowerCase()))
      .map((b) => ({
        id: `auto-bday-${b.id}`,
        title: `${b.name}'s birthday wish`,
        kind: 'birthday',
        time: '09:00',
        repeat: 'yearly',
        nagUntilReply: false,
        active: true,
        dateHint: b.date,
        autoSource: 'Family',
      }));
    const liveRegs: (TelegramReminder & { autoSource: string })[] = pendingRegistrations.map((ev) => ({
      id: `auto-reg-${ev.id}`,
      title: ev.title,
      kind: 'event',
      time: new Date(ev.dueAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
      repeat: 'once',
      nagUntilReply: true,
      active: true,
      dateHint: ev.dueAt.slice(0, 10),
      autoSource: 'Events',
    }));
    return [...reminders, ...liveBirthdays, ...liveRegs];
  }, [reminders, birthdays, pendingRegistrations]);

  const visible = syncedReminders.filter((r) => filter === 'all' || r.kind === filter);
  const activeCount = syncedReminders.filter((r) => r.active).length;

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <ShareCardModal payload={sharePayload} onClose={() => setSharePayload(null)} />

      <PageHeroBanner
        theme="reminders"
        tall
        eyebrow="Telegram Bot & Auto-Alerts"
        title="Reminders & Follow-ups"
        subtitle="Keep nagging pings active until you reply for medicines, event registrations, and auto-scheduled birthdays."
        milestones={[
          { label: 'Active alerts', value: `${activeCount}`, pct: Math.min(100, activeCount * 20) },
          { label: 'Event regs', value: `${pendingRegistrations.length}`, pct: pendingRegistrations.length ? 65 : 100 },
          { label: 'Bot status', value: telegramChatId ? 'Connected' : 'Ready', pct: telegramChatId ? 100 : 45 },
        ]}
        action={
          <motion.button
            whileTap={{ scale: 0.93 }}
            type="button"
            onClick={handleAutoScheduleBirthdays}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[#0c4a6e] shadow-lg transition hover:scale-105"
          >
            <Cake className="h-4 w-4 text-[#e5486a]" />
            Auto-schedule Birthdays
          </motion.button>
        }
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 rounded-2xl border border-[#a7f3d0] bg-[#ecfdf5] px-4 py-3 text-xs font-extrabold text-[#0e9f6e] shadow-md"
          >
            <Sparkles className="h-4 w-4" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Telegram Reminder Card */}
      <form onSubmit={handleAdd} className="dl-card space-y-4 rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0284c7]">
              <Send className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">New Telegram reminder</h2>
              <p className="mt-1 text-xs pk-text-muted">
                {telegramChatId
                  ? `Linked to Telegram chat ${telegramChatId}`
                  : 'Connect your Bot Token in Settings to deliver live Telegram messages.'}
              </p>
            </div>
          </div>
          {!telegramChatId && (
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="rounded-full bg-[#e8ecff] px-3 py-1.5 text-[11px] font-bold text-[#3451e8] hover:bg-[#dbe2ff]"
            >
              Connect Telegram Bot ↗
            </button>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Reminder (e.g. Evening medicine, Register for hackathon...)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/60 px-3.5 text-xs font-medium outline-none focus:border-[#0284c7] sm:col-span-4"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as RemKind)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/60 px-2.5 text-xs font-bold outline-none sm:col-span-2"
          >
            <option value="medicine">💊 Medicine</option>
            <option value="event">🎟️ Event Reg</option>
            <option value="birthday">🎂 Birthday</option>
            <option value="custom">🔔 Custom</option>
          </select>
          <input
            type="date"
            value={dateHint}
            onChange={(e) => setDateHint(e.target.value)}
            title="Optional custom start date"
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/60 px-2.5 text-xs font-semibold outline-none focus:border-[#0284c7] sm:col-span-2"
          />
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/60 px-2.5 text-xs font-bold outline-none sm:col-span-2"
          />
          <select
            value={repeat}
            onChange={(e) => setRepeat(e.target.value as 'daily' | 'once' | 'yearly')}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/60 px-2 text-xs font-bold outline-none sm:col-span-1"
          >
            <option value="daily">Daily</option>
            <option value="once">Once</option>
            <option value="yearly">Yearly</option>
          </select>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#0284c7] to-[#3451e8] text-xs font-extrabold text-white shadow-sm hover:opacity-95 sm:col-span-1"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold pk-text-muted">
          <input
            type="checkbox"
            checked={nag}
            onChange={(e) => setNag(e.target.checked)}
            className="h-4 w-4 rounded accent-[#0284c7]"
          />
          Repeat follow-up ping until I reply <strong>Done</strong> on Telegram
        </label>
      </form>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-1 w-fit">
        {(['all', 'medicine', 'event', 'birthday', 'custom'] as const).map((k) => {
          const active = filter === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`relative rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition-colors ${
                active ? 'text-white' : 'text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="remindersFilterPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0284c7] to-[#3451e8] shadow-sm"
                />
              )}
              <span className="relative z-10">
                {k === 'all' ? `All (${syncedReminders.length})` : `${KIND_META[k].emoji} ${KIND_META[k].label}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reminders Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((r) => {
            const meta = KIND_META[r.kind];
            const Icon = meta.Icon;
            return (
              <motion.article
                layout
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className={`dl-card flex flex-col justify-between gap-4 p-5 ${
                  r.active ? '' : 'opacity-65'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                      style={{ backgroundColor: meta.soft, color: meta.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase"
                        style={{ backgroundColor: meta.soft, color: meta.color }}
                      >
                        {meta.label} · {r.repeat}
                      </span>
                      <p className="mt-1 flex items-center gap-1 text-xs font-bold tabular-nums pk-text-muted">
                        <CalendarClock className="h-3.5 w-3.5" />
                        {r.time} {r.dateHint ? `· ${r.dateHint}` : ''}
                      </p>
                    </div>
                  </div>
                  {!r.autoSource && (
                    <button
                      type="button"
                      onClick={() => remove(r.id)}
                      aria-label="Delete reminder"
                      className="rounded-lg p-1.5 text-[var(--dl-ink-3)] hover:bg-[#ffe8ee] hover:text-[#e5486a]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  {r.autoSource && (
                    <span className="rounded-full bg-[#e0f6ec] px-2 py-0.5 text-[9.5px] font-extrabold text-[#0e9f6e]">
                      Synced · {r.autoSource}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-serif-display text-[22px] leading-tight">{r.title}</h3>
                  {r.nagUntilReply && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284c7]">
                      <Check className="h-3 w-3" /> Keeps pinging until reply
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleActive(r.id)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
                    style={{ backgroundColor: r.active ? '#0e9f6e' : '#64748b' }}
                  >
                    {r.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {r.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await sendTelegramMessage(
                        `${meta.emoji} PlanKaro Reminder (${r.time}): ${r.title}`,
                      );
                      showToast(
                        res.ok
                          ? `Sent "${r.title}" to Telegram! 📨`
                          : res.error || 'Could not send to Telegram.',
                      );
                    }}
                    aria-label="Send reminder to Telegram now"
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-full bg-[#e0f2fe] px-3 text-xs font-bold text-[#0284c7] transition hover:bg-[#bae6fd] dark:bg-[#0284c7]/20 dark:text-[#38bdf8]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSharePayload({
                        kind: 'reminder',
                        title: r.title,
                        subtitle: `${meta.label} · ${r.repeat}`,
                        highlight: r.time,
                        message: r.nagUntilReply
                          ? 'Quick heads-up! Reply Done when you finish this.'
                          : 'Just a friendly PlanKaro reminder so nothing slips!',
                      })
                    }
                    className="inline-flex h-9 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] px-3.5 text-xs font-bold hover:border-[#0284c7] hover:text-[#0284c7]"
                  >
                    Share
                  </button>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
