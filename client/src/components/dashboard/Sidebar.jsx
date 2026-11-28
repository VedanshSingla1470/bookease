
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  Users,
  Clock3,
  Star,
  BarChart3,
  Settings,
  X,
  CalendarCheck,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Bookings",
    path: "/dashboard/bookings",
    icon: CalendarDays,
  },
  {
    label: "Services",
    path: "/dashboard/services",
    icon: BriefcaseBusiness,
  },
  {
    label: "Staff",
    path: "/dashboard/staff",
    icon: Users,
  },
  {
    label: "Availability",
    path: "/dashboard/availability",
    icon: Clock3,
  },
  {
    label: "Reviews",
    path: "/dashboard/reviews",
    icon: Star,
  },
  {
    label: "Analytics",
    path: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    label: "Settings",
    path: "/dashboard/settings",
    icon: Settings,
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">
              <CalendarCheck size={20} />
            </div>

            <span className="text-xl font-bold text-white">
              Book<span className="text-indigo-400">Ease</span>
            </span>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-indigo-600/15 text-indigo-400"
                        : "text-slate-400 hover:bg-slate-900 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <p className="text-xs text-slate-500">BookEase Workspace</p>
          <p className="mt-1 text-sm font-medium text-slate-300">
            Business Management
          </p>
        </div>
      </aside>
    </>
  );
}
