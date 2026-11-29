
import { useEffect, useState } from "react";
import {
  Users,
  Building2,
  CalendarCheck,
  UserCheck,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { getPlatformDashboard } from "../../services/platformAdmin.service";

const StatCard = ({ title, value, description, icon: Icon }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
        <Icon size={21} />
      </div>
    </div>

    <p className="mt-5 text-3xl font-bold text-slate-900">
      {Number(value || 0).toLocaleString()}
    </p>

    <p className="mt-1 text-sm text-slate-500">{description}</p>
  </div>
);

export default function PlatformAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPlatformDashboard();
      setStats(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load platform statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading platform statistics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} />
          {error}
        </div>
        <button
          onClick={loadDashboard}
          className="mt-3 text-sm font-semibold underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Users",
      value: stats?.users?.total,
      description: `${stats?.users?.active || 0} active users`,
      icon: Users,
    },
    {
      title: "Suspended Users",
      value: stats?.users?.suspended,
      description: "Accounts currently suspended",
      icon: UserCheck,
    },
    {
      title: "Organizations",
      value: stats?.organizations?.total,
      description: `${stats?.organizations?.active || 0} active organizations`,
      icon: Building2,
    },
    {
      title: "Suspended Organizations",
      value: stats?.organizations?.suspended,
      description: "Organizations currently suspended",
      icon: AlertTriangle,
    },
    {
      title: "Total Bookings",
      value: stats?.bookings?.total,
      description: "Bookings across the platform",
      icon: CalendarCheck,
    },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor users, organizations, and booking activity.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">
          Platform health snapshot
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Active user rate</p>
            <p className="mt-1 text-2xl font-bold">
              {stats?.users?.total
                ? Math.round(
                    (stats.users.active / stats.users.total) * 100
                  )
                : 0}%
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Active organization rate
            </p>
            <p className="mt-1 text-2xl font-bold">
              {stats?.organizations?.total
                ? Math.round(
                    (stats.organizations.active /
                      stats.organizations.total) *
                      100
                  )
                : 0}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
