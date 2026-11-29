
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  Users,
  BriefcaseBusiness,
  Star,
  IndianRupee,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  LoaderCircle,
  Download,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";

import {
  getAnalyticsOverview,
  getBookingTrends,
  getServicePerformance,
  getStaffPerformance,
  getCustomerStatistics,
} from "../../services/analytics.service";

function getLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialDates() {
  const today = new Date();
  const start = new Date(today);

  start.setDate(today.getDate() - 29);

  return {
    from: getLocalDate(start),
    to: getLocalDate(today),
  };
}

function toStartOfDayISO(date) {
  return new Date(`${date}T00:00:00`).toISOString();
}

function toEndOfDayISO(date) {
  return new Date(`${date}T23:59:59.999`).toISOString();
}

function unwrap(response) {
  return response?.data ?? response;
}

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors.map((item) => item.message).join(", ");
  }

  return error.response?.data?.message || "Unable to load analytics.";
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(Number(value || 0));
}

function formatCurrency(value, currency = "INR") {
  const amount = Number(value || 0);

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${formatNumber(amount)}`;
  }
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function getArray(data, keys = []) {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
}

function StatCard({ title, value, description, icon, iconClass }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-lg p-2 ${iconClass}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-white">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

function MetricRow({ label, value, total, className = "bg-indigo-500" }) {
  const percentage =
    total > 0 ? Math.min((Number(value || 0) / total) * 100, 100) : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="text-slate-400">{label}</span>
        <span className="font-medium text-white">
          {formatNumber(value)}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full ${className}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function BookingTrendChart({ trends }) {
  const maxValue = Math.max(
    1,
    ...trends.map((item) => Number(item.totalBookings || 0))
  );

  if (!trends.length) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-500">
        No booking trend data available for this period.
      </div>
    );
  }

  const visibleTrends = trends.slice(-14);

  return (
    <div className="space-y-4">
      <div className="flex h-56 items-end gap-2 overflow-x-auto pb-2">
        {visibleTrends.map((item, index) => {
          const total = Number(item.totalBookings || 0);
          const completed = Number(item.completedBookings || 0);
          const cancelled = Number(item.cancelledBookings || 0);
          const confirmed = Number(item.confirmedBookings || 0);

          const height = Math.max((total / maxValue) * 100, total ? 4 : 0);
          const completedHeight = total ? (completed / total) * height : 0;
          const cancelledHeight = total ? (cancelled / total) * height : 0;
          const confirmedHeight = total
            ? Math.max(height - completedHeight - cancelledHeight, 0)
            : 0;

          return (
            <div
              key={`${item.date}-${index}`}
              className="flex min-w-8 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatDate(item.date)}: ${total} bookings`}
            >
              <span className="text-[10px] text-slate-500">
                {total || ""}
              </span>

              <div
                className="flex w-full max-w-10 flex-col justify-end overflow-hidden rounded-t-md bg-slate-800"
                style={{ height: `${height}%`, minHeight: total ? 4 : 0 }}
              >
                <div
                  className="w-full bg-emerald-500"
                  style={{ height: `${completedHeight}%` }}
                />
                <div
                  className="w-full bg-red-400"
                  style={{ height: `${cancelledHeight}%` }}
                />
                <div
                  className="w-full bg-indigo-500"
                  style={{ height: `${confirmedHeight}%` }}
                />
              </div>

              <span className="whitespace-nowrap text-[10px] text-slate-500">
                {formatDate(item.date)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 border-t border-slate-800 pt-4">
        <Legend color="bg-indigo-500" label="Other / confirmed" />
        <Legend color="bg-emerald-500" label="Completed" />
        <Legend color="bg-red-400" label="Cancelled" />
      </div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2 text-xs text-slate-400">
      <span className={`h-2.5 w-2.5 rounded-sm ${color}`} />
      {label}
    </div>
  );
}

function PerformanceTable({
  title,
  rows,
  nameKey,
  emptyMessage,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 px-5 py-4">
        <h2 className="font-semibold text-white">{title}</h2>
      </div>

      {rows.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left">
            <thead className="bg-slate-950/50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Bookings</th>
                <th className="px-5 py-3 font-medium">Completed</th>
                <th className="px-5 py-3 font-medium">Booking value</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {rows.map((row, index) => (
                <tr key={row.serviceId || row.staffId || index}>
                  <td className="px-5 py-4 text-sm font-medium text-white">
                    {row[nameKey] || "Unknown"}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">
                    {formatNumber(row.totalBookings)}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">
                    {formatNumber(row.completedBookings)}
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-300">
                    {formatCurrency(row.bookingValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AnalyticsPage() {
  const { selectedOrganization } = useOrganization();

  const organizationId =
    selectedOrganization?._id || selectedOrganization?.id;

  const [dates, setDates] = useState(getInitialDates);

  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    if (!organizationId) {
      setLoading(false);
      return;
    }

    if (dates.from > dates.to) {
      setError("The start date cannot be later than the end date.");
      return;
    }

    setLoading(true);
    setError("");

    const params = {
      from: toStartOfDayISO(dates.from),
      to: toEndOfDayISO(dates.to),
    };

    try {
      const [
        overviewResponse,
        trendsResponse,
        servicesResponse,
        staffResponse,
        customersResponse,
      ] = await Promise.all([
        getAnalyticsOverview(organizationId, params),
        getBookingTrends(organizationId, params),
        getServicePerformance(organizationId, params),
        getStaffPerformance(organizationId, params),
        getCustomerStatistics(organizationId, params),
      ]);

      const overviewData = unwrap(overviewResponse);
      const trendsData = unwrap(trendsResponse);
      const servicesData = unwrap(servicesResponse);
      const staffData = unwrap(staffResponse);
      const customersData = unwrap(customersResponse);

      setOverview(overviewData?.data ?? overviewData);

      const trendResult = trendsData?.data ?? trendsData;
      const serviceResult = servicesData?.data ?? servicesData;
      const staffResult = staffData?.data ?? staffData;
      const customerResult = customersData?.data ?? customersData;

      setTrends(getArray(trendResult, ["trends", "bookings"]));
      setServices(getArray(serviceResult, ["services"]));
      setStaff(getArray(staffResult, ["staff"]));
      setCustomers(
        getArray(customerResult?.topCustomers ?? customerResult, [
          "topCustomers",
        ])
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [organizationId, dates.from, dates.to]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const bookingStats = overview?.bookings || {};
  const customerStats = overview?.customers || {};
  const businessStats = overview?.business || {};
  const reviewStats = overview?.reviews || {};

  const bookingTotal = Number(bookingStats.totalBookings || 0);

  const completionRate = useMemo(() => {
    if (!bookingTotal) return "0%";

    return `${(
      (Number(bookingStats.completedBookings || 0) / bookingTotal) *
      100
    ).toFixed(1)}%`;
  }, [bookingStats.completedBookings, bookingTotal]);

  const exportCustomers = () => {
    if (!customers.length) return;

    const headers = [
      "First Name",
      "Last Name",
      "Email",
      "Total Bookings",
      "Completed Bookings",
      "Booking Value",
    ];

    const rows = customers.map((customer) => [
      customer.firstName,
      customer.lastName,
      customer.email,
      customer.totalBookings,
      customer.completedBookings,
      customer.bookingValue,
    ]);

    const escapeCsv = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "bookease-top-customers.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (!organizationId) {
    return (
      <p className="text-slate-300">
        Select a business workspace first.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Business Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track bookings, customers, services and staff performance.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh analytics
        </button>
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-2 block text-xs font-medium text-slate-400">
            From date
          </label>
          <input
            type="date"
            value={dates.from}
            max={dates.to}
            onChange={(event) =>
              setDates((previous) => ({
                ...previous,
                from: event.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
          />
        </div>

        <div className="flex-1">
          <label className="mb-2 block text-xs font-medium text-slate-400">
            To date
          </label>
          <input
            type="date"
            value={dates.to}
            min={dates.from}
            onChange={(event) =>
              setDates((previous) => ({
                ...previous,
                to: event.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
          />
        </div>

        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading || !dates.from || !dates.to}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          Apply dates
        </button>
      </section>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-80 items-center justify-center gap-3 text-slate-400">
          <LoaderCircle size={22} className="animate-spin" />
          Loading business analytics...
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total bookings"
              value={formatNumber(bookingStats.totalBookings)}
              description="Bookings in selected date range"
              icon={<CalendarDays size={19} />}
              iconClass="bg-indigo-500/10 text-indigo-400"
            />

            <StatCard
              title="Completed bookings"
              value={formatNumber(bookingStats.completedBookings)}
              description={`Completion rate: ${completionRate}`}
              icon={<CheckCircle2 size={19} />}
              iconClass="bg-emerald-500/10 text-emerald-400"
            />

            <StatCard
              title="Booking value"
              value={formatCurrency(bookingStats.bookingValue)}
              description="Value of bookings, not verified payments"
              icon={<IndianRupee size={19} />}
              iconClass="bg-amber-500/10 text-amber-400"
            />

            <StatCard
              title="Total customers"
              value={formatNumber(customerStats.total)}
              description="Customers in the selected period"
              icon={<Users size={19} />}
              iconClass="bg-sky-500/10 text-sky-400"
            />

            <StatCard
              title="Upcoming bookings"
              value={formatNumber(bookingStats.upcomingBookings)}
              description="Upcoming appointments"
              icon={<Clock size={19} />}
              iconClass="bg-blue-500/10 text-blue-400"
            />

            <StatCard
              title="Active services"
              value={formatNumber(businessStats.activeServices)}
              description="Currently active services"
              icon={<BriefcaseBusiness size={19} />}
              iconClass="bg-violet-500/10 text-violet-400"
            />

            <StatCard
              title="Active staff"
              value={formatNumber(businessStats.activeStaff)}
              description="Currently active staff members"
              icon={<Activity size={19} />}
              iconClass="bg-teal-500/10 text-teal-400"
            />

            <StatCard
              title="Average rating"
              value={
                Number(reviewStats.averageRating || 0).toFixed(1)
              }
              description={`${formatNumber(reviewStats.totalReviews)} published reviews`}
              icon={<Star size={19} />}
              iconClass="bg-amber-500/10 text-amber-400"
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="mb-5">
                <h2 className="font-semibold text-white">
                  Booking trends
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Daily bookings over the selected period. Showing up to the latest 14 days.
                </p>
              </div>

              <BookingTrendChart trends={trends} />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="font-semibold text-white">
                Booking status
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Distribution across all bookings in this period.
              </p>

              <div className="mt-6 space-y-5">
                <MetricRow
                  label="Confirmed"
                  value={bookingStats.confirmedBookings}
                  total={bookingTotal}
                  className="bg-indigo-500"
                />
                <MetricRow
                  label="Completed"
                  value={bookingStats.completedBookings}
                  total={bookingTotal}
                  className="bg-emerald-500"
                />
                <MetricRow
                  label="Cancelled"
                  value={bookingStats.cancelledBookings}
                  total={bookingTotal}
                  className="bg-red-400"
                />
                <MetricRow
                  label="No-show"
                  value={bookingStats.noShowBookings}
                  total={bookingTotal}
                  className="bg-amber-400"
                />
              </div>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <PerformanceTable
              title="Service performance"
              rows={services}
              nameKey="serviceName"
              emptyMessage="No service performance data available."
            />

            <PerformanceTable
              title="Staff performance"
              rows={staff}
              nameKey="staffName"
              emptyMessage="No staff performance data available."
            />
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">
                  Top customers
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Customers ranked by booking activity.
                </p>
              </div>

              <button
                type="button"
                onClick={exportCustomers}
                disabled={!customers.length}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>

            {customers.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No customer statistics available.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-950/50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Customer</th>
                      <th className="px-5 py-3 font-medium">Email</th>
                      <th className="px-5 py-3 font-medium">Bookings</th>
                      <th className="px-5 py-3 font-medium">Completed</th>
                      <th className="px-5 py-3 font-medium">Booking value</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800">
                    {customers.map((customer, index) => (
                      <tr key={customer.customerId || index}>
                        <td className="px-5 py-4 text-sm font-medium text-white">
                          {[customer.firstName, customer.lastName]
                            .filter(Boolean)
                            .join(" ") || "Customer"}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-400">
                          {customer.email || "—"}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-300">
                          {formatNumber(customer.totalBookings)}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-300">
                          {formatNumber(customer.completedBookings)}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-300">
                          {formatCurrency(customer.bookingValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
