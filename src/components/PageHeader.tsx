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
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] pk-text-muted">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif-display text-[38px] leading-[1.05] text-black dark:text-white sm:text-[44px]">
          {title}
        </h1>
        <p className="mt-1.5 text-sm pk-text-muted">{subtitle}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
