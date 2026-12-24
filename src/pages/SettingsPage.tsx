import { useRef } from 'react';
import {
  CheckCircle2,
  Download,
  Monitor,
  Moon,
  Send,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { exportDataAsJson } from '../lib/storage';
import type { AppSettings, PlanKaroData } from '../types';

interface SettingsPageProps {
  data: PlanKaroData;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportData: (data: PlanKaroData) => void;
}

export function SettingsPage({ data, onUpdateSettings, onImportData }: SettingsPageProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { settings } = data;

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

          <input
            type="text"
            placeholder="@YourPlanKaroBot"
            value={settings.telegramHandle}
            onChange={(e) => onUpdateSettings({ telegramHandle: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
          />

          <ul className="space-y-2 text-xs pk-text-secondary">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              SQL schema with RLS ready in <code className="font-mono">supabase/migrations/</code>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              Webhook &amp; cron Edge Functions ready in{' '}
              <code className="font-mono">supabase/functions/</code>
            </li>
          </ul>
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
      </div>
    </div>
  );
}
