interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}

export function PageHeader({ eyebrow, title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1.5 inline-flex rounded-full border-2 border-[#1E1A2B] bg-[#FFC93C] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#1E1A2B] dark:border-white/30">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-1 text-sm font-medium pk-text-muted">{subtitle}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
