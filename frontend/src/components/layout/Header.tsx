interface HeaderProps {
  title: string;
  subtitle: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white px-5 py-4 lg:px-7">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
          Phase 2 Graph Preview
        </p>
        <h1 className="text-2xl font-semibold tracking-normal text-ink">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-graphite">{subtitle}</p>
      </div>
    </header>
  );
}
