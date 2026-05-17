interface EmptyStateProps {
  title: string;
  body: string;
}

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <div className="flex h-full min-h-80 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white">
      <div className="max-w-md text-center">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-graphite">{body}</p>
      </div>
    </div>
  );
}
