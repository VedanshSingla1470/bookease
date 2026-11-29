
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  UserRound,
  BriefcaseBusiness,
  X,
  LoaderCircle,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import { getOrganizationBookings } from "../../services/booking.service";

const PAGE_SIZE = 10;

const STATUSES = [
  "ALL",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
];

function unwrap(response) {
  return response?.data ?? response;
}

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors.map((item) => item.message).join(", ");
  }

  return error.response?.data?.message || "Unable to load bookings.";
}

function getId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id || value.id || "";
}

function getPersonName(person) {
  if (!person) return "Unknown customer";

  if (typeof person === "string") {
    return person;
  }

  const name = [person.firstName, person.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || person.name || person.email || "Unknown";
}

function formatDate(value, options = {}) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

function formatTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function formatCurrency(amount, currency = "INR") {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) return "—";

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    return `${currency} ${numericAmount.toFixed(2)}`;
  }
}

function getStatusStyles(status) {
  switch (status) {
    case "CONFIRMED":
      return "bg-blue-500/10 text-blue-300 border-blue-500/20";
    case "COMPLETED":
      return "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
    case "CANCELLED":
      return "bg-red-500/10 text-red-300 border-red-500/20";
    case "NO_SHOW":
      return "bg-amber-500/10 text-amber-300 border-amber-500/20";
    default:
      return "bg-slate-700/50 text-slate-300 border-slate-600";
  }
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusStyles(
        status
      )}`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function BookingDetails({ booking, onClose }) {
  if (!booking) return null;

  const customer = booking.customer;
  const staff = booking.staff;
  const service = booking.service;
  const snapshot = booking.serviceSnapshot || {};

  const serviceName =
    snapshot.name || service?.name || "Service";

  const duration =
    snapshot.durationMinutes || service?.durationMinutes;

  const price =
    snapshot.price ?? service?.price;

  const currency =
    snapshot.currency || service?.currency || "INR";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close booking details"
        className="absolute inset-0 cursor-default"
      />

      <aside className="relative z-10 h-full w-full max-w-lg overflow-y-auto border-l border-slate-800 bg-slate-950 p-6 shadow-2xl">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Appointment details</p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Booking
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-400">Status</span>
            <StatusBadge status={booking.status} />
          </div>

          <p className="mt-4 text-2xl font-bold text-white">
            {formatDate(booking.startAt)}
          </p>

          <p className="mt-1 text-sm text-slate-400">
            {formatTime(booking.startAt)} – {formatTime(booking.endAt)}
          </p>
        </div>

        <div className="space-y-5">
          <DetailSection title="Customer" icon={<UserRound size={17} />}>
            <p className="font-medium text-white">
              {getPersonName(customer)}
            </p>
            {customer?.email && (
              <p className="mt-1 text-sm text-slate-400">
                {customer.email}
              </p>
            )}
            {customer?.phone && (
              <p className="mt-1 text-sm text-slate-400">
                {customer.phone}
              </p>
            )}
          </DetailSection>

          <DetailSection title="Service" icon={<BriefcaseBusiness size={17} />}>
            <p className="font-medium text-white">{serviceName}</p>
            {duration && (
              <p className="mt-1 text-sm text-slate-400">
                {duration} minutes
              </p>
            )}
            <p className="mt-1 text-sm text-slate-400">
              {formatCurrency(price, currency)}
            </p>
          </DetailSection>

          <DetailSection title="Staff member" icon={<UserRound size={17} />}>
            <p className="font-medium text-white">
              {getPersonName(staff?.user || staff)}
            </p>
            {staff?.user?.email && (
              <p className="mt-1 text-sm text-slate-400">
                {staff.user.email}
              </p>
            )}
          </DetailSection>

          <DetailSection title="Appointment time" icon={<Clock size={17} />}>
            <p className="font-medium text-white">
              {formatDate(booking.startAt, {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {formatTime(booking.startAt)} – {formatTime(booking.endAt)}
            </p>
            {booking.timezone && (
              <p className="mt-1 text-xs text-slate-500">
                {booking.timezone}
              </p>
            )}
          </DetailSection>

          {booking.customerNotes && (
            <div className="border-t border-slate-800 pt-5">
              <h3 className="mb-2 text-sm font-medium text-slate-300">
                Customer notes
              </h3>
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-400">
                {booking.customerNotes}
              </p>
            </div>
          )}

          {booking.cancellationReason && (
            <div className="border-t border-slate-800 pt-5">
              <h3 className="mb-2 text-sm font-medium text-slate-300">
                Cancellation reason
              </h3>
              <p className="text-sm text-slate-400">
                {booking.cancellationReason}
              </p>
            </div>
          )}

          <div className="border-t border-slate-800 pt-5">
            <p className="text-xs text-slate-500">
              Booking ID
            </p>
            <p className="mt-1 break-all font-mono text-xs text-slate-400">
              {getId(booking)}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function DetailSection({ title, icon, children }) {
  return (
    <div className="border-b border-slate-800 pb-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-300">
        <span className="text-indigo-400">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

export default function BookingsPage() {
  const { selectedOrganization } = useOrganization();

  const organizationId =
    selectedOrganization?._id || selectedOrganization?.id;

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [status, setStatus] = useState("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(
    async (requestedPage = 1) => {
      if (!organizationId) {
        setBookings([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = {
          page: requestedPage,
          limit: PAGE_SIZE,
        };

        if (status !== "ALL") params.status = status;
        if (from) params.from = from;
        if (to) params.to = to;

        const response = await getOrganizationBookings(
          organizationId,
          params
        );

        const result = unwrap(response);
        const data = result?.data ?? result;

        setBookings(
          Array.isArray(data?.bookings)
            ? data.bookings
            : Array.isArray(data)
              ? data
              : []
        );

        setPagination({
          page: data?.pagination?.page ?? requestedPage,
          totalPages: data?.pagination?.totalPages ?? 1,
          total: data?.pagination?.total ?? data?.total ?? 0,
        });
      } catch (err) {
        setError(getErrorMessage(err));
        setBookings([]);
      } finally {
        setLoading(false);
      }
    },
    [organizationId, status, from, to]
  );

  useEffect(() => {
    loadBookings(1);
  }, [loadBookings]);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return bookings;

    return bookings.filter((booking) => {
      const customer = getPersonName(booking.customer);
      const email = booking.customer?.email || "";
      const service =
        booking.serviceSnapshot?.name ||
        booking.service?.name ||
        "";
      const staff = getPersonName(
        booking.staff?.user || booking.staff
      );

      return [customer, email, service, staff, getId(booking)]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [bookings, search]);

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
            Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            View and manage appointments for your business.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadBookings(pagination.page)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Bookings in result</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {pagination.total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Current page</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {pagination.page}
            <span className="text-base font-normal text-slate-500">
              {" "} / {pagination.totalPages}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Showing</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {filteredBookings.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Page size</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {PAGE_SIZE}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search current page..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item === "ALL" ? "All statuses" : item.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            aria-label="From date"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
          />

          <input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            aria-label="To date"
            min={from || undefined}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Search filters the currently loaded page. Status and date filters are sent to the server.
          </p>

          <button
            type="button"
            onClick={() => {
              setStatus("ALL");
              setFrom("");
              setTo("");
              setSearch("");
            }}
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            Clear filters
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-4">
          <CalendarDays size={18} className="text-indigo-400" />
          <h2 className="font-semibold text-white">
            Appointment list
          </h2>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-slate-400">
            <LoaderCircle size={22} className="animate-spin" />
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays
              size={36}
              className="mx-auto text-slate-600"
            />
            <p className="mt-4 font-medium text-white">
              No bookings found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your filters or check back when customers book appointments.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="border-b border-slate-800 bg-slate-950/50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Customer</th>
                    <th className="px-5 py-4 font-medium">Service</th>
                    <th className="px-5 py-4 font-medium">Staff</th>
                    <th className="px-5 py-4 font-medium">Date & time</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {filteredBookings.map((booking) => {
                    const snapshot = booking.serviceSnapshot || {};
                    const customer = booking.customer;
                    const staff = booking.staff;

                    return (
                      <tr
                        key={getId(booking)}
                        className="hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-white">
                            {getPersonName(customer)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {customer?.email || "No email"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-300">
                          {snapshot.name || booking.service?.name || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-300">
                          {getPersonName(staff?.user || staff)}
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-white">
                            {formatDate(booking.startAt)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatTime(booking.startAt)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={booking.status} />
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-300">
                          {formatCurrency(
                            snapshot.price ?? booking.service?.price,
                            snapshot.currency || booking.service?.currency || "INR"
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(booking)}
                            className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1 || loading}
                  onClick={() => loadBookings(pagination.page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    pagination.page >= pagination.totalPages || loading
                  }
                  onClick={() => loadBookings(pagination.page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedBooking && (
        <BookingDetails
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}
