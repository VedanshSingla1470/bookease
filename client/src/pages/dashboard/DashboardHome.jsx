
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Users,
  BriefcaseBusiness,
  IndianRupee,
  Clock3,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import {
  getDashboardOverview,
  getRecentBookings,
} from "../../services/dashboard.service";

import StatCard from "../../components/dashboard/StatCard";
import RecentBookings from "../../components/dashboard/RecentBookings";
import LoadingSpinner from "../../components/common/LoadingSpinner";

function unwrapResponse(response) {
  return response?.data ?? response;
}

function extractBookings(response) {
  const payload = unwrapResponse(response);

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.bookings)) return payload.bookings;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
}

function getMetric(data, candidates) {
  for (const candidate of candidates) {
    const value = candidate
      .split(".")
      .reduce((current, key) => current?.[key], data);

    if (value !== undefined && value !== null) return value;
  }

  return 0;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export default function DashboardHome() {
  const { selectedOrganization } = useOrganization();

  const [overview, setOverview] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedOrganization?._id) return;

    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [overviewResponse, bookingsResponse] =
          await Promise.all([
            getDashboardOverview(selectedOrganization._id),
            getRecentBookings(selectedOrganization._id),
          ]);

        if (cancelled) return;

        setOverview(unwrapResponse(overviewResponse));
        setBookings(extractBookings(bookingsResponse));
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load dashboard information."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [selectedOrganization?._id]);

  if (!selectedOrganization) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-8">
        <h2 className="text-xl font-semibold">No organization selected</h2>
        <p className="mt-2 text-sm text-slate-400">
          Create or join an organization to access your dashboard.
        </p>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  const stats = [
    {
      title: "Total bookings",
      value: getMetric(overview, ["totalBookings", "bookings.total", "total"]),
      description: "Bookings in the selected reporting period",
      icon: CalendarDays,
      iconColor: "text-indigo-400",
    },
    {
      title: "Confirmed bookings",
      value: getMetric(overview, ["confirmedBookings", "bookings.confirmed", "confirmed"]),
      description: "Currently confirmed appointments",
      icon: Clock3,
      iconColor: "text-emerald-400",
    },
    {
      title: "Completed bookings",
      value: getMetric(overview, ["completedBookings", "bookings.completed", "completed"]),
      description: "Successfully completed appointments",
      icon: CheckCircle2,
      iconColor: "text-blue-400",
    },
    {
      title: "Customers",
      value: getMetric(overview, ["customers.total", "totalCustomers", "customers"]),
      description: "Customers with bookings",
      icon: Users,
      iconColor: "text-violet-400",
    },
    {
      title: "Active services",
      value: getMetric(overview, ["services.active", "activeServices"]),
      description: "Services available for booking",
      icon: BriefcaseBusiness,
      iconColor: "text-amber-400",
    },
    {
      title: "Booking value",
      value: formatCurrency(
        getMetric(overview, ["bookingValue", "revenue", "bookings.bookingValue"])
      ),
      description: "Value of confirmed and completed bookings",
      icon: IndianRupee,
      iconColor: "text-emerald-400",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-indigo-400">
            Business overview
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Here's what's happening at {selectedOrganization.name}.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-400">
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Recent bookings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            The latest appointments for your business.
          </p>
        </div>

        <RecentBookings bookings={bookings} />
      </section>
    </div>
  );
}
