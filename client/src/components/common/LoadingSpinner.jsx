
export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-indigo-500" />
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  );
}
