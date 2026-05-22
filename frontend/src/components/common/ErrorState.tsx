interface ErrorStateProps {
  title?: string;
  message: string;
}

export function ErrorState({
  title = "Unable to load graph",
  message
}: ErrorStateProps) {
  return (
    <div className="glass-panel rounded-lg p-5 text-rose-100">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6">{message}</p>
    </div>
  );
}
