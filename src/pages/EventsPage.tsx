import { useMemo, useState } from 'react';
import { Briefcase, CalendarHeart, ExternalLink, Plus, Ticket, Trash2 } from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type {
  ApplicationEntry,
  ApplicationKind,
  ApplicationStatus,
  ItemType,
  PlannerItem,
} from '../types';

interface EventsPageProps {
  items: PlannerItem[];
  applications: ApplicationEntry[];
  onQuickAdd: (type: ItemType) => void;
  onAddApplication: (app: Omit<ApplicationEntry, 'id'>) => void;
  onCycleApplicationStatus: (id: string) => void;
  onDeleteApplication: (id: string) => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration: (id: string) => void;
}

type FilterKey = 'all' | 'applications' | 'event' | 'registration';

const STATUS_META: Record<ApplicationStatus, { label: string; cls: string }> = {
  applied: { label: 'Applied', cls: 'bg-[#e3f1ff] text-[#1d8fe1]' },
  followup_due: { label: 'Follow-up due', cls: 'bg-[#fff3d1] text-[#b45309]' },
  interview: { label: 'Interview', cls: 'bg-[#efeaff] text-[#7c5cff]' },
  offer: { label: 'Accepted / Offer', cls: 'bg-[#e0f6ec] text-[#0e9f6e]' },
  closed: { label: 'Closed', cls: 'bg-[#eef0f6] text-[#6b7280]' },
};

export function EventsPage({
  items,
  applications,
  onQuickAdd,
  onAddApplication,
  onCycleApplicationStatus,
  onDeleteApplication,
  onDone,
  onSnooze,
  onDelete,
  onToggleRegistration,
}: EventsPageProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [title, setTitle] = useState('');
  const [org, setOrg] = useState('');
  const [kind, setKind] = useState<ApplicationKind>('job');
  const [followUpDate, setFollowUpDate] = useState('');
  const [url, setUrl] = useState('');

  const eventItems = useMemo(
    () =>
      items
        .filter(
          (i) =>
            !i.deletedAt &&
            i.status === 'active' &&
            (i.type === 'event' || i.type === 'registration'),
        )
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [items],
  );

  const followUpCount = applications.filter((a) => a.status === 'followup_due').length;
  const pendingRegCount = eventItems.filter(
    (i) => i.type === 'registration' && !i.registrationDone,
  ).length;

  const handleSubmitApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const fu = new Date();
    fu.setDate(fu.getDate() + 3);
    onAddApplication({
      title: title.trim(),
      org: org.trim() || 'Organization',
      kind,
      status: 'applied',
      appliedDate: today,
      followUpDate: followUpDate || fu.toISOString().slice(0, 10),
      url: url.trim() || undefined,
    });
    setTitle('');
    setOrg('');
    setFollowUpDate('');
    setUrl('');
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="events"
        eyebrow="Deadlines & Follow-ups"
        title="Events & Applications"
        subtitle="Jobs, hackathons, scholarships, events, and registration deadlines — never miss a follow-up."
        milestones={[
          { label: 'Applications', value: `${applications.length}`, pct: Math.min(100, applications.length * 20) },
          { label: 'Follow-ups due', value: `${followUpCount}`, pct: followUpCount > 0 ? 100 : 0 },
          { label: 'Pending regs', value: `${pendingRegCount}`, pct: pendingRegCount > 0 ? 80 : 0 },
        ]}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onQuickAdd('event')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/20 px-4 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/30"
            >
              <CalendarHeart className="h-4 w-4" />
              + Event
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd('registration')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#9a3412] shadow-sm hover:bg-amber-50"
            >
              <Ticket className="h-4 w-4" />
              + Deadline
            </button>
          </div>
        }
      />

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ['all', 'All'],
            ['applications', `Applications (${applications.length})`],
            ['event', 'Events'],
            ['registration', 'Deadlines & Regs'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors ${
              filter === key
                ? 'bg-[#3451e8] text-white'
                : 'dl-card pk-text-secondary hover:text-[#3451e8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {(filter === 'all' || filter === 'applications') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#f97316]" />
            <h2 className="font-serif-display text-[26px] leading-none">
              Applications &amp; Follow-ups
            </h2>
          </div>

          <form onSubmit={handleSubmitApp} className="dl-card grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Role / Event applied to"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-sm outline-none lg:col-span-2 dark:border-white/10 dark:bg-white/[0.05]"
            />
            <input
              type="text"
              placeholder="Company / Organizer"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              className="h-10 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-sm outline-none dark:border-white/10 dark:bg-white/[0.05]"
            />
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as ApplicationKind)}
              className="h-10 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-sm outline-none dark:border-white/10 dark:bg-white/[0.05]"
            >
              <option value="job">Job / Internship</option>
              <option value="hackathon">Hackathon</option>
              <option value="event">Event</option>
              <option value="scholarship">Scholarship</option>
              <option value="other">Other</option>
            </select>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#3451e8] text-xs font-semibold text-white hover:bg-[#2238c2]"
            >
              <Plus className="h-4 w-4" />
              Track
            </button>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              aria-label="Follow-up date"
              className="h-9 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-xs outline-none dark:border-white/10 dark:bg-white/[0.05]"
            />
            <input
              type="url"
              placeholder="Application link (optional)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="h-9 rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-xs outline-none sm:col-span-2 lg:col-span-4 dark:border-white/10 dark:bg-white/[0.05]"
            />
          </form>

          <div className="grid gap-3 md:grid-cols-2">
            {applications.map((app) => {
              const st = STATUS_META[app.status];
              return (
                <article key={app.id} className="dl-card flex flex-col gap-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#f2f4fa] px-2 py-0.5 text-[10px] font-bold uppercase pk-text-muted dark:bg-white/10">
                          {app.kind}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCycleApplicationStatus(app.id)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}
                          title="Tap to update status"
                        >
                          {st.label} →
                        </button>
                      </div>
                      <h3 className="mt-1.5 font-sans text-[15px] font-semibold">{app.title}</h3>
                      <p className="text-xs pk-text-muted">
                        {app.org} · Follow up {app.followUpDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteApplication(app.id)}
                      aria-label="Delete application"
                      className="rounded-lg p-1.5 pk-text-muted hover:text-[#e5486a]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {app.notes && <p className="text-xs pk-text-secondary">{app.notes}</p>}
                  {app.url && (
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#3451e8] hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open link
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {(filter === 'all' || filter === 'event' || filter === 'registration') && (
        <section className="space-y-3">
          <h2 className="font-serif-display text-[26px] leading-none">
            Upcoming Events &amp; Deadlines
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {eventItems
              .filter((i) => (filter === 'all' ? true : i.type === filter))
              .map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isOverdue={new Date(item.dueAt).getTime() < Date.now()}
                  onDone={onDone}
                  onSnooze={onSnooze}
                  onDelete={onDelete}
                  onToggleRegistration={onToggleRegistration}
                />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
