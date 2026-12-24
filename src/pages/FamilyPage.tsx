import { useState } from 'react';
import { Cake, Plus, Sparkles, Trash2 } from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { BirthdayEntry } from '../types';

export interface IndianFestival {
  name: string;
  date: string; // YYYY-MM-DD
  kind: string;
}

export const INDIAN_FESTIVALS_2026_2027: IndianFestival[] = [
  { name: 'Christmas', date: '2026-12-25', kind: 'Holiday' },
  { name: 'New Year', date: '2027-01-01', kind: 'Holiday' },
  { name: 'Makar Sankranti / Pongal', date: '2027-01-14', kind: 'Festival' },
  { name: 'Republic Day', date: '2027-01-26', kind: 'National' },
  { name: 'Maha Shivratri', date: '2027-03-06', kind: 'Festival' },
  { name: 'Holi', date: '2027-03-22', kind: 'Festival' },
  { name: 'Gudi Padwa / Ugadi', date: '2027-04-07', kind: 'Festival' },
  { name: 'Eid ul-Fitr (approx.)', date: '2027-03-10', kind: 'Festival' },
  { name: 'Ram Navami', date: '2027-04-15', kind: 'Festival' },
  { name: 'Independence Day', date: '2027-08-15', kind: 'National' },
  { name: 'Raksha Bandhan', date: '2027-08-17', kind: 'Festival' },
  { name: 'Janmashtami', date: '2027-08-25', kind: 'Festival' },
  { name: 'Ganesh Chaturthi', date: '2027-09-04', kind: 'Festival' },
  { name: 'Gandhi Jayanti', date: '2027-10-02', kind: 'National' },
  { name: 'Dussehra', date: '2027-10-10', kind: 'Festival' },
  { name: 'Diwali', date: '2027-10-29', kind: 'Festival' },
];

export function daysUntilMmDd(mmdd: string): number {
  const [m, d] = mmdd.split('-').map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), m - 1, d);
  if (next < today) next = new Date(now.getFullYear() + 1, m - 1, d);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}

function daysUntilIso(date: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${date}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function FamilyPage({
  birthdays,
  onAddBirthday,
  onDeleteBirthday,
}: {
  birthdays: BirthdayEntry[];
  onAddBirthday: (b: Omit<BirthdayEntry, 'id'>) => void;
  onDeleteBirthday: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Friend');
  const [dateInput, setDateInput] = useState('');

  const sortedBirthdays = [...birthdays]
    .map((b) => ({ ...b, days: daysUntilMmDd(b.date) }))
    .sort((a, b) => a.days - b.days);

  const upcomingFestivals = INDIAN_FESTIVALS_2026_2027.map((f) => ({
    ...f,
    days: daysUntilIso(f.date),
  }))
    .filter((f) => f.days >= 0)
    .sort((a, b) => a.days - b.days);

  const nextBday = sortedBirthdays[0];
  const nextFest = upcomingFestivals[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dateInput) return;
    // dateInput is YYYY-MM-DD -> keep MM-DD
    const mmdd = dateInput.slice(5, 10);
    onAddBirthday({ name: name.trim(), relation: relation.trim() || 'Family', date: mmdd });
    setName('');
    setDateInput('');
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="events"
        eyebrow="Family & Festivals"
        title="Birthdays & Celebrations"
        subtitle="Keep family & friend birthdays alongside upcoming Indian festivals."
        milestones={[
          {
            label: 'Next birthday',
            value: nextBday ? `${nextBday.name} · ${nextBday.days}d` : '—',
            pct: nextBday ? Math.max(8, 100 - Math.min(92, nextBday.days)) : 0,
          },
          {
            label: 'Next festival',
            value: nextFest ? `${nextFest.name.split(' ')[0]} · ${nextFest.days}d` : '—',
            pct: nextFest ? Math.max(10, 100 - Math.min(90, nextFest.days)) : 0,
          },
          { label: 'Saved birthdays', value: `${birthdays.length}`, pct: Math.min(100, birthdays.length * 15) },
        ]}
      />

      {/* Add birthday */}
      <form onSubmit={handleSubmit} className="dl-card grid gap-2.5 p-4 sm:grid-cols-4 sm:p-5">
        <input
          type="text"
          required
          placeholder="Name (e.g. Rohan)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-10 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-sm outline-none dark:border-white/10 dark:bg-white/[0.05]"
        />
        <input
          type="text"
          placeholder="Relation (Friend, Sister…)"
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
          className="h-10 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-sm outline-none dark:border-white/10 dark:bg-white/[0.05]"
        />
        <input
          type="date"
          required
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="h-10 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-sm outline-none dark:border-white/10 dark:bg-white/[0.05]"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#3451e8] text-xs font-semibold text-white hover:bg-[#2238c2]"
        >
          <Plus className="h-4 w-4" />
          Add Birthday
        </button>
      </form>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Family & Friends Birthdays */}
        <section className="dl-card space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Cake className="h-4 w-4 text-[#e5486a]" />
            <h2 className="font-serif-display text-[26px] leading-none">Birthdays</h2>
          </div>
          <div className="divide-y divide-[#eef0f6] dark:divide-white/[0.06]">
            {sortedBirthdays.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold">
                    {b.name} <span className="text-xs font-normal pk-text-muted">· {b.relation}</span>
                  </p>
                  <p className="text-xs pk-text-muted">
                    {b.date} · {b.days === 0 ? 'Today!' : `in ${b.days} days`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#ffe8ee] px-2.5 py-0.5 text-[11px] font-bold text-[#e5486a] tabular-nums">
                    {b.days === 0 ? 'Today' : `${b.days}d`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteBirthday(b.id)}
                    aria-label="Delete birthday"
                    className="rounded-lg p-1.5 pk-text-muted hover:text-[#e5486a]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Indian Festivals */}
        <section className="dl-card space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#d48a00]" />
            <h2 className="font-serif-display text-[26px] leading-none">
              Upcoming Indian Festivals
            </h2>
          </div>
          <div className="max-h-[420px] divide-y divide-[#eef0f6] overflow-y-auto no-scrollbar dark:divide-white/[0.06]">
            {upcomingFestivals.map((f) => (
              <div key={f.name} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium">{f.name}</p>
                  <p className="text-[11px] pk-text-muted">
                    {f.date} · {f.kind}
                  </p>
                </div>
                <span className="rounded-full bg-[#fff3d1] px-2.5 py-0.5 text-[11px] font-bold text-[#b45309] tabular-nums">
                  {f.days === 0 ? 'Today' : `${f.days}d`}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
