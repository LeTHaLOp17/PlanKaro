import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { PageHeader } from '../components/PageHeader';
import { LINKEDIN_STAGE_META } from '../lib/meta';
import type { LinkedInStage, PlannerItem } from '../types';

interface LinkedInPageProps {
  items: PlannerItem[];
  onQuickAdd: () => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onAdvanceLinkedIn: (id: string) => void;
}

const STAGES: LinkedInStage[] = ['idea', 'draft', 'scheduled', 'posted'];

export function LinkedInPage({
  items,
  onQuickAdd,
  onDone,
  onSnooze,
  onDelete,
  onAdvanceLinkedIn,
}: LinkedInPageProps) {
  const [mobileStage, setMobileStage] = useState<LinkedInStage | 'all'>('all');

  const posts = useMemo(
    () =>
      items
        .filter((i) => !i.deletedAt && i.type === 'linkedin')
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [items],
  );

  const mobileFiltered =
    mobileStage === 'all' ? posts : posts.filter((p) => (p.linkedinStage ?? 'idea') === mobileStage);

  return (
    <div className="animate-page-in">
      <PageHeader
        eyebrow="Creator Studio"
        title="LinkedIn Pipeline"
        subtitle="Move every post cleanly from Idea → Draft → Scheduled → Posted."
        action={
          <button
            type="button"
            onClick={onQuickAdd}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-bold text-white hover:bg-sky-700"
          >
            <Plus className="h-4 w-4" />
            New Post
          </button>
        }
      />

      {/* Mobile segmented filter */}
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar xl:hidden">
        <button
          type="button"
          onClick={() => setMobileStage('all')}
          className={`h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold ${
            mobileStage === 'all' ? 'bg-slate-900 text-white dark:bg-sky-600' : 'pk-card'
          }`}
        >
          All ({posts.length})
        </button>
        {STAGES.map((s) => {
          const count = posts.filter((p) => (p.linkedinStage ?? 'idea') === s).length;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setMobileStage(s)}
              className={`h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold ${
                mobileStage === s ? 'bg-slate-900 text-white dark:bg-sky-600' : 'pk-card'
              }`}
            >
              {LINKEDIN_STAGE_META[s].label} ({count})
            </button>
          );
        })}
      </div>

      {/* Mobile / Tablet stacked list */}
      <div className="space-y-3 xl:hidden">
        {mobileFiltered.length === 0 ? (
          <div className="pk-card p-8 text-center text-xs pk-text-muted">
            No posts in this stage yet.
          </div>
        ) : (
          mobileFiltered.map((post) => (
            <ItemCard
              key={post.id}
              item={post}
              isOverdue={post.status === 'active' && new Date(post.dueAt).getTime() < Date.now()}
              onDone={onDone}
              onSnooze={onSnooze}
              onDelete={onDelete}
              onAdvanceLinkedIn={onAdvanceLinkedIn}
            />
          ))
        )}
      </div>

      {/* Desktop 4-column Kanban Board */}
      <div className="hidden gap-4 xl:grid xl:grid-cols-4">
        {STAGES.map((stage) => {
          const stageMeta = LINKEDIN_STAGE_META[stage];
          const colItems = posts.filter((p) => (p.linkedinStage ?? 'idea') === stage);
          return (
            <section
              key={stage}
              className={`pk-card flex flex-col border-t-4 p-3 ${stageMeta.accentBorder}`}
            >
              <header className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${stageMeta.dotClass}`} />
                  <h2 className="font-display text-sm font-bold">{stageMeta.label}</h2>
                </div>
                <span className="pk-subtle px-2 py-0.5 text-xs font-bold">{colItems.length}</span>
              </header>

              <div className="flex flex-1 flex-col gap-2.5">
                {colItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 p-5 text-center text-xs pk-text-muted dark:border-slate-800">
                    Empty
                  </div>
                ) : (
                  colItems.map((post) => (
                    <ItemCard
                      key={post.id}
                      item={post}
                      compact
                      isOverdue={
                        post.status === 'active' && new Date(post.dueAt).getTime() < Date.now()
                      }
                      onDone={onDone}
                      onSnooze={onSnooze}
                      onDelete={onDelete}
                      onAdvanceLinkedIn={onAdvanceLinkedIn}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
