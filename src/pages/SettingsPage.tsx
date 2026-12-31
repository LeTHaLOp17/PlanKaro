import { useRef, useState } from 'react';
import {
  Cloud,
  Database,
  Download,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Send,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  Volume2,
  Square,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { exportDataAsJson } from '../lib/storage';
import { getTelegramConfig, saveTelegramConfig, sendTelegramMessage } from '../lib/telegram';
import { getVoiceConfig, saveVoiceConfig, speakText, stopSpeaking } from '../lib/tts';
import {
  deleteCloudState,
  isSupabaseConfigured,
  pullCloudState,
  pushCloudState,
  signOutCloud,
  updateCloudProfile,
} from '../lib/supabase';
import type { AppSettings, PlanKaroData } from '../types';

interface SettingsPageProps {
  data: PlanKaroData;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateProfile?: (name: string, displayName: string) => void;
  onImportData: (data: PlanKaroData) => void;
  onSignOut?: () => void;
  onDeleteAllData?: () => void;
}

export function SettingsPage({
  data,
  onUpdateSettings,
  onUpdateProfile,
  onImportData,
  onSignOut,
  onDeleteAllData,
}: SettingsPageProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { settings } = data;
  const [sbStatus, setSbStatus] = useState<string>('');
  const [sbBusy, setSbBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [accountBusy, setAccountBusy] = useState(false);
  const [profileName, setProfileName] = useState(data.auth.name || '');
  const [profileDisplay, setProfileDisplay] = useState(data.auth.displayName || data.auth.name || '');
  const [profileStatus, setProfileStatus] = useState('');
  const [tgToken, setTgToken] = useState(() => getTelegramConfig().botToken);
  const [tgChatId, setTgChatId] = useState(() => getTelegramConfig().chatId);
  const [tgStatus, setTgStatus] = useState('');
  const [tgBusy, setTgBusy] = useState(false);
  const [voiceCfg, setVoiceCfg] = useState(() => getVoiceConfig());
  const [voiceStatus, setVoiceStatus] = useState('');

  const handleSaveAndTestTelegram = async () => {
    saveTelegramConfig({ botToken: tgToken, chatId: tgChatId });
    onUpdateSettings({ telegramConnected: Boolean(tgToken.trim() && tgChatId.trim()) });
    if (!tgToken.trim() || !tgChatId.trim()) {
      setTgStatus('Enter both your Bot Token and numeric Chat ID.');
      return;
    }
    setTgBusy(true);
    setTgStatus('Sending test ping…');
    const res = await sendTelegramMessage(
      `✅ PlanKaro Telegram connected!\nHi ${data.auth.displayName || data.auth.name || 'Friend'} — your reminders are ready.`,
      { botToken: tgToken, chatId: tgChatId },
    );
    setTgBusy(false);
    setTgStatus(res.ok ? 'Test ping delivered! Check Telegram ✓' : res.error || 'Failed to send.');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = profileName.trim();
    const cleanDisplay = profileDisplay.trim() || cleanName;
    if (!cleanName) return;
    setAccountBusy(true);
    try {
      const res = await updateCloudProfile(cleanName, cleanDisplay);
      onUpdateProfile?.(cleanName, cleanDisplay);
      setProfileStatus(res.ok ? 'Profile saved ✓' : `Saved locally (${res.error})`);
      window.setTimeout(() => setProfileStatus(''), 3000);
    } finally {
      setAccountBusy(false);
    }
  };

  const handleSignOutClick = async () => {
    setAccountBusy(true);
    try {
      await signOutCloud();
      onSignOut?.();
    } finally {
      setAccountBusy(false);
    }
  };

  const handleDeleteAllClick = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setAccountBusy(true);
    try {
      await deleteCloudState();
      await signOutCloud();
      onDeleteAllData?.();
    } finally {
      setAccountBusy(false);
      setConfirmDelete(false);
    }
  };
  const sbConnected = isSupabaseConfigured();

  const handleSaveAndPush = async () => {
    setSbBusy(true);
    setSbStatus('Syncing…');
    const res = await pushCloudState(data);
    setSbBusy(false);
    setSbStatus(res.ok ? 'Synced to your private cloud account ✓' : `Error: ${res.error}`);
  };

  const handlePull = async () => {
    setSbBusy(true);
    setSbStatus('Restoring…');
    const res = await pullCloudState();
    setSbBusy(false);
    if (!res.ok) {
      setSbStatus(`Error: ${res.error}`);
    } else if (!res.data) {
      setSbStatus('Connected — no cloud backup yet. Click Sync Now.');
    } else {
      onImportData(res.data);
      setSbStatus('Restored latest backup from cloud ✓');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PlanKaroData;
      if (Array.isArray(parsed.items)) {
        onImportData(parsed);
      }
    } catch {
      alert('Please select a valid PlanKaro JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="animate-page-in space-y-5">
      <PageHeroBanner
        theme="settings"
        eyebrow="Preferences"
        title="Settings & Backup"
        subtitle="Theme, quiet sleep hours, Telegram Bot follow-ups, and offline JSON backups."
        milestones={[
          { label: 'Telegram', value: settings.telegramHandle ? 'Linked' : 'Ready', pct: settings.telegramHandle ? 100 : 40 },
          { label: 'Backup', value: 'JSON', pct: 100 },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Theme */}
        <section className="pk-card space-y-4 p-5">
          <div>
            <h2 className="font-display text-base font-bold">Appearance</h2>
            <p className="text-xs pk-text-muted">Matches system automatically or lock light/dark.</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['system', Monitor, 'System'],
                ['light', Sun, 'Light'],
                ['dark', Moon, 'Dark'],
              ] as const
            ).map(([key, Icon, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onUpdateSettings({ theme: key })}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors ${
                  settings.theme === key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'pk-subtle text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Quiet Sleep Hours */}
        <section className="pk-card space-y-4 p-5">
          <div>
            <h2 className="font-display text-base font-bold">Sleep Hours (Quiet Mode)</h2>
            <p className="text-xs pk-text-muted">
              Follow-ups and hydration pings pause automatically during sleep hours.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold pk-text-secondary">
              Sleep start (0–23)
              <input
                type="number"
                min="0"
                max="23"
                value={settings.sleepStartHour}
                onChange={(e) =>
                  onUpdateSettings({ sleepStartHour: Number(e.target.value) || 0 })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="text-xs font-semibold pk-text-secondary">
              Wake up (0–23)
              <input
                type="number"
                min="0"
                max="23"
                value={settings.sleepEndHour}
                onChange={(e) =>
                  onUpdateSettings({ sleepEndHour: Number(e.target.value) || 0 })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
          </div>
        </section>

        {/* Telegram Bot Setup */}
        <section className="pk-card space-y-4 p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Send className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold">Telegram Bot Follow-ups</h2>
                <p className="text-xs pk-text-muted">Done / Snooze 10m / Skip buttons</p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                settings.telegramHandle
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
              }`}
            >
              {settings.telegramHandle ? 'Linked' : 'Setup Ready'}
            </span>
          </div>

          <div className="space-y-2.5">
            <input
              type="text"
              placeholder="@YourPlanKaroBot (optional handle)"
              value={settings.telegramHandle}
              onChange={(e) => onUpdateSettings({ telegramHandle: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
            />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="password"
                autoComplete="off"
                placeholder="Bot Token (from @BotFather)"
                value={tgToken}
                onChange={(e) => {
                  setTgToken(e.target.value);
                  saveTelegramConfig({ botToken: e.target.value, chatId: tgChatId });
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="Numeric Chat ID (e.g. 123456789)"
                value={tgChatId}
                onChange={(e) => {
                  setTgChatId(e.target.value);
                  saveTelegramConfig({ botToken: tgToken, chatId: e.target.value });
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={tgBusy}
                onClick={handleSaveAndTestTelegram}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0066ff] to-[#6d4aff] px-4 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {tgBusy ? 'Sending…' : 'Save & Send Test Ping'}
              </button>
              {tgStatus && (
                <span className="text-xs font-semibold text-[#0284c7] dark:text-[#38bdf8]">
                  {tgStatus}
                </span>
              )}
            </div>
          </div>

          <ol className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-[11.5px] pk-text-secondary dark:bg-white/[0.04]">
            <li><strong>1.</strong> Open Telegram → search <strong>@BotFather</strong> → send <code className="font-mono">/newbot</code> and copy your Bot Token.</li>
            <li><strong>2.</strong> Open your new bot, tap <strong>Start</strong>, and send <code className="font-mono">Hi</code> once.</li>
            <li><strong>3.</strong> Search <strong>@userinfobot</strong> → tap <strong>Start</strong> to copy your numeric Chat ID.</li>
            <li><strong>4.</strong> Token stays only in this device&apos;s browser storage; tap <strong>Save &amp; Send Test Ping</strong> to verify instantly.</li>
          </ol>
        </section>

        {/* Voice Generator (Web Speech + Optional Local Piper TTS) */}
        <section className="pk-card space-y-4 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300">
                <Volume2 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold">Voice Generator (Piper / Browser TTS)</h2>
                <p className="text-xs pk-text-muted">
                  Zero-cost offline voice briefings. Uses built-in Web Speech by default, or your local Piper server if set.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-semibold">
              <span className="pk-text-muted">Speaking speed ({voiceCfg.rate.toFixed(1)}×)</span>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.1"
                value={voiceCfg.rate}
                onChange={(e) => {
                  const next = { ...voiceCfg, rate: Number(e.target.value) };
                  setVoiceCfg(next);
                  saveVoiceConfig(next);
                }}
                className="w-full accent-[#0066ff]"
              />
            </label>
            <input
              type="url"
              placeholder="Optional local Piper URL (e.g. http://localhost:5000)"
              value={voiceCfg.piperUrl}
              onChange={(e) => {
                const next = { ...voiceCfg, piperUrl: e.target.value };
                setVoiceCfg(next);
                saveVoiceConfig(next);
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={async () => {
                const res = await speakText(
                  `Hello ${data.auth.displayName || data.auth.name || 'Friend'}. PlanKaro voice briefing is ready.`,
                  voiceCfg,
                );
                setVoiceStatus(
                  res.ok
                    ? `Speaking via ${res.engine === 'piper' ? 'local Piper' : 'browser voice'} ✓`
                    : res.error || 'Could not play voice.',
                );
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#0066ff] px-4 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
            >
              <Volume2 className="h-4 w-4" />
              Test Voice
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setVoiceStatus('Stopped.');
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/70 px-4 text-xs font-bold dark:border-slate-700 dark:bg-white/5"
            >
              <Square className="h-3.5 w-3.5" />
              Stop
            </button>
            {voiceStatus && (
              <span className="text-xs font-semibold text-[#0284c7] dark:text-[#38bdf8]">
                {voiceStatus}
              </span>
            )}
          </div>
        </section>

        {/* Private Cloud Sync Status (configured project-wide via .env — no raw keys exposed) */}
        <section className="pk-card space-y-4 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Database className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold">Private Cloud Sync</h2>
                <p className="text-xs pk-text-muted">
                  Your data is isolated per account with Row-Level Security across PC &amp; iPhone 14.
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                sbConnected
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Cloud className="h-3 w-3" />
              {sbConnected ? 'Connected' : 'Local-first'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={sbBusy || !sbConnected}
              onClick={() => void handleSaveAndPush()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
            >
              <Cloud className="h-3.5 w-3.5" />
              Sync Now
            </button>
            <button
              type="button"
              disabled={sbBusy || !sbConnected}
              onClick={() => void handlePull()}
              className="pk-subtle inline-flex h-10 items-center gap-1.5 px-4 text-xs font-bold hover:bg-slate-200 disabled:opacity-50 dark:hover:bg-slate-700"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sbBusy ? 'animate-spin' : ''}`} />
              Restore from Cloud
            </button>
            {sbStatus && (
              <span className="text-xs font-semibold pk-text-secondary">{sbStatus}</span>
            )}
          </div>
        </section>

        {/* Offline Backup */}
        <section className="pk-card space-y-4 p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Offline Data &amp; Backup</h2>
              <p className="text-xs pk-text-muted">Export anytime or restore on any device.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => exportDataAsJson(data)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
            >
              <Download className="h-4 w-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="pk-subtle inline-flex h-11 items-center justify-center gap-2 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <Upload className="h-4 w-4" />
              Import JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
          <p className="text-[11px] pk-text-muted">
            Note: Keep your standard iPhone Clock alarm for critical medicines.
          </p>
        </section>

        {/* Account: Sign Out & Delete Data */}
        <section className="pk-card space-y-4 border border-[#fecdd3] bg-[#fff5f7]/60 p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
              <LogOut className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Account &amp; Security</h2>
              <p className="text-xs pk-text-muted">
                Edit your name anytime — your verified email is locked for security.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="text-[11px] font-semibold pk-text-secondary">
                Full name
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-[#3451e8] dark:border-white/15 dark:bg-white/[0.06]"
                />
              </label>
              <label className="text-[11px] font-semibold pk-text-secondary">
                Display name
                <input
                  type="text"
                  required
                  value={profileDisplay}
                  onChange={(e) => setProfileDisplay(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-[#3451e8] dark:border-white/15 dark:bg-white/[0.06]"
                />
              </label>
            </div>
            <label className="block text-[11px] font-semibold pk-text-secondary">
              Email (locked)
              <input
                type="email"
                readOnly
                disabled
                value={data.auth.email || 'Not signed in'}
                className="mt-1 h-10 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.03]"
              />
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                disabled={accountBusy}
                className="h-9 rounded-full bg-[#3451e8] px-4 text-xs font-bold text-white hover:bg-[#2238c2] disabled:opacity-50"
              >
                Save profile
              </button>
              {profileStatus && (
                <span className="text-xs font-semibold text-[#0e9f6e]">{profileStatus}</span>
              )}
            </div>
          </form>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={accountBusy}
              onClick={() => void handleSignOutClick()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.06] dark:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>

            <button
              type="button"
              disabled={accountBusy}
              onClick={() => void handleDeleteAllClick()}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-bold text-white transition disabled:opacity-50 ${
                confirmDelete
                  ? 'bg-rose-700 ring-2 ring-rose-400 hover:bg-rose-800'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              <Trash2 className="h-4 w-4" />
              {confirmDelete ? 'Confirm Delete All' : 'Delete Data & Sign Out'}
            </button>
          </div>

          {confirmDelete && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-rose-100/80 px-3 py-2 text-[11px] font-semibold text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
              <span>This wipes your saved cloud &amp; local data permanently.</span>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="underline"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
