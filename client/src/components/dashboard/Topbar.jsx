
import { Menu, ChevronDown, LogOut, Building2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useOrganization } from "../../context/OrganizationContext";

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  const {
    organizations,
    selectedOrganization,
    setSelectedOrganization,
  } = useOrganization();

  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-slate-950/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="relative flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
          <Building2 size={17} className="text-indigo-400" />

          <select
            value={selectedOrganization?._id || ""}
            onChange={(event) => {
              const selected = organizations.find(
                (org) => org._id === event.target.value
              );

              setSelectedOrganization(selected || null);
            }}
            className="max-w-[170px] cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium text-white outline-none"
            aria-label="Select organization"
          >
            {organizations.length === 0 && (
              <option value="">No organization</option>
            )}

            {organizations.map((org) => (
              <option
                key={org._id}
                value={org._id}
                className="bg-slate-900"
              >
                {org.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-2 text-slate-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-white">
            {fullName || "BookEase User"}
          </p>
          <p className="text-xs text-slate-500">
            {user?.email || ""}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
          {(user?.firstName?.[0] || "B").toUpperCase()}
        </div>

        <button
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
