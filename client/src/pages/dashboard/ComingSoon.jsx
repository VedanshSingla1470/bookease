
import { Construction } from "lucide-react";

export default function ComingSoon({ title }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900 px-6 text-center">
      <div className="rounded-2xl bg-indigo-500/10 p-4 text-indigo-400">
        <Construction size={32} />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-white">{title}</h1>

      <p className="mt-2 max-w-md text-sm text-slate-400">
        We're building this part of your BookEase workspace.
        It will be available in an upcoming development layer.
      </p>
    </div>
  );
}
