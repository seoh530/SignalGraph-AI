interface HeaderProps {
  title: string;
  subtitle: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="fixed left-5 right-5 top-5 z-20 px-1 py-1 lg:left-72 lg:right-auto lg:w-[460px]">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200 drop-shadow-[0_0_16px_rgba(103,232,249,0.45)]">
          Phase 2 Graph Preview
        </p>
        <h1 className="text-xl font-semibold tracking-normal text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)]">
          {title}
        </h1>
        <p className="max-w-md text-sm leading-6 text-slate-300 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
          {subtitle}
        </p>
      </div>
    </header>
  );
}
