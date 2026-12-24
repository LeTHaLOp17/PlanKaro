import { useRef } from 'react';
import { Download, Moon, Send, Sun, Upload, X } from 'lucide-react';
import type { AppSettings, PlanKaroData } from '../types';
import { exportDataAsJson } from '../lib/storage';

interface SettingsModalProps {
  open: boolean;
  data: PlanKaroData;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportData: (data: PlanKaroData) => void;
}

export function SettingsModal({
  open,
  data,
  onClose,
  onUpdateSettings,
  onImportData,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  const { settings } = data;

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PlanKaroData;
      if (Array.isArray(parsed.items)) {
        onImportData(parsed);
        onClose();
      }
    } catch {
      alert('Valid PlanKaro backup JSON file select karo.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center">
      <div className="safe-bottom max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:bg-slate-900 sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Settings & Backup</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Theme */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Appearance
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(['system', 'light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: t })}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold capitalize ${
                    settings.theme === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {t === 'light' && <Sun className="h-3.5 w-3.5" />}
                  {t === 'dark' && <Moon className="h-3.5 w-3.5" />}
                  {t}
                </button>
              ))}
            </div>
          </section>

          {/* Sleep Hours */}
          <section className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <h3 className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">
              Sleep Hours (No Disturb)
            </h3>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
              In hours mein Telegram follow-ups & water pings pause rahenge.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Sleep start (hour)
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={settings.sleepStartHour}
                  onChange={(e) =>
                    onUpdateSettings({ sleepStartHour: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Wake up (hour)
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={settings.sleepEndHour}
                  onChange={(e) =>
                    onUpdateSettings({ sleepEndHour: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
            </div>
          </section>

          {/* Telegram Bot */}
          <section className="rounded-2xl border border-blue-200/80 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Telegram Bot Reminders
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Supabase Edge Functions ready hain (`supabase/functions/`). Bot connect hone ke baad
              tappable <strong>Done / Snooze / Skip</strong> buttons Telegram pe aayenge.
            </p>
            <input
              type="text"
              placeholder="@YourPlanKaroBot handle (optional note)"
              value={settings.telegramHandle}
              onChange={(e) => onUpdateSettings({ telegramHandle: e.target.value })}
              className="mt-3 w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm dark:border-blue-800 dark:bg-slate-900"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Follow-up every {settings.followUpIntervalMinutes}m</span>
              <span>Max {settings.maxFollowUps} nudges</span>
            </div>
          </section>

          {/* Local Backup */}
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Local Backup (Offline Safe)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportDataAsJson(data)}
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
              >
                <Download className="h-4 w-4" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200"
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
          </section>
        </div>
      </div>
    </div>
  );
}
