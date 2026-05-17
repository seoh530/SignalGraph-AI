interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Loading graph data..." }: LoadingStateProps) {
  return (
    <div className="flex h-full min-h-80 items-center justify-center rounded-lg border border-slate-200 bg-white">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
        <p className="text-sm font-medium text-slate-700">{message}</p>
      </div>
    </div>
  );
}
