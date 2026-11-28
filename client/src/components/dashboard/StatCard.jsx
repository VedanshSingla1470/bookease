
export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-indigo-400",
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>

        {Icon && (
          <div className={`rounded-lg bg-slate-800 p-2 ${iconColor}`}>
            <Icon size={19} />
          </div>
        )}
      </div>

      <p className="mt-5 text-3xl font-bold tracking-tight text-white">
        {value ?? "—"}
      </p>

      {description && (
        <p className="mt-2 text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
}
