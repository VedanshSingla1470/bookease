
import { Link, Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="px-6 py-5">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          Book<span className="text-indigo-400">Ease</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <Outlet />
      </main>

      <footer className="py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} BookEase. All rights reserved.
      </footer>
    </div>
  );
}
