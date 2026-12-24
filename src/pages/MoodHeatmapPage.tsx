import { motion } from 'framer-motion';
import { useState } from 'react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { getLocalDateKey } from '../lib/schedule';
import type { JournalMood } from '../types';

const MOOD_COLORS: Record<JournalMood, { label: string; color: string }> = {
  stressed: { label: 'Rough', color: '#e5486a' },
  low: { label: 'Low', color: '#ff8a65' },
  okay: { label: 'Okay', color: '#ffc53d' },
  good: { label: 'Good', color: '#1d8fe1' },
  great: { label: 'Great', color: '#0e9f6e' },
};

const MOOD_ORDER: JournalMood[] = ['stressed', 'low', 'okay', 'good', 'great'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function MoodHeatmapPage({
  moodLog,
  onSetMoodForDate,
}: {
  moodLog: Record<string, JournalMood>;
  onSetMoodForDate: (dateKey: string, mood: JournalMood) => void;
}) {
  const year = new Date().getFullYear();
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateKey());

  const loggedCount = Object.keys(moodLog).filter((k) => k.startsWith(String(year))).length;

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="journal"
        eyebrow="Year in Pixels"
        title={`${year} Mood Heatmap`}
        subtitle="Tap any day of the year to log or update how your day felt."
        milestones={[
          { label: 'Days logged', value: `${loggedCount}`, pct: Math.min(100, (loggedCount / 365) * 100) },
          { label: 'Selected', value: selectedDate, pct: 100 },
        ]}
      />

      {/* Quick mood picker for selected date */}
      <section className="dl-card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-xs font-semibold">
          Set mood for <span className="font-bold text-[#3451e8]">{selectedDate}</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MOOD_ORDER.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onSetMoodForDate(selectedDate, m)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#e4e7f1] bg-white px-3 text-xs font-semibold hover:scale-105 transition-transform dark:border-white/10 dark:bg-white/[0.06]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: MOOD_COLORS[m].color }}
              />
              {MOOD_COLORS[m].label}
            </button>
          ))}
        </div>
      </section>

      {/* 12-Month Grid Heatmap */}
      <section className="dl-card overflow-x-auto p-5">
        <div className="grid min-w-[680px] grid-cols-12 gap-2">
          {MONTHS.map((label, monthIdx) => {
            const days = new Date(year, monthIdx + 1, 0).getDate();
            return (
              <div key={label} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-semibold pk-text-muted">{label}</span>
                <div className="flex flex-col gap-1">
                  {Array.from({ length: days }, (_, dayIdx) => {
                    const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(
                      dayIdx + 1,
                    ).padStart(2, '0')}`;
                    const mood = moodLog[key];
                    const isSelected = selectedDate === key;
                    return (
                      <motion.button
                        key={key}
                        type="button"
                        whileHover={{ scale: 1.35 }}
                        onClick={() => setSelectedDate(key)}
                        title={`${key}: ${mood ? MOOD_COLORS[mood].label : 'Unlogged'}`}
                        className={`h-4 w-6 rounded-[5px] transition-shadow ${
                          isSelected ? 'ring-2 ring-[#3451e8] ring-offset-1' : ''
                        }`}
                        style={{
                          backgroundColor: mood
                            ? MOOD_COLORS[mood].color
                            : 'rgba(138, 145, 171, 0.16)',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
