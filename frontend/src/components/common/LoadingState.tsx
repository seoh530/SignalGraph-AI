interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Loading graph data..." }: LoadingStateProps) {
  return (
    <div className="glass-panel flex h-full min-h-80 items-center justify-center rounded-lg">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-cyan-200/20 border-t-cyan-200" />
        <p className="text-sm font-medium text-slate-200">{message}</p>
      </div>
    </div>
  );
}
