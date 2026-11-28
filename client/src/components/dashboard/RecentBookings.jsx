
import { CalendarDays } from "lucide-react";

function getStatusStyle(status) {
  const styles = {
    CONFIRMED: "bg-emerald-500/10 text-emerald-400",
    COMPLETED: "bg-blue-500/10 text-blue-400",
    CANCELLED: "bg-red-500/10 text-red-400",
    NO_SHOW: "bg-amber-500/10 text-amber-400",
  };

  return styles[status] || "bg-slate-700 text-slate-300";
}

function getCustomerName(booking) {
  const customer = booking.customer;

  if (!customer) return "Customer";

  return (
    [customer.firstName, customer.lastName]
      .filter(Boolean)
      .join(" ") || customer.name || customer.email || "Customer"
  );
}

function getServiceName(booking) {
  return (
    booking.serviceSnapshot?.name ||
    booking.service?.name ||
    "Service"
  );
}

export default function RecentBookings({ bookings = [] }) {
  if (!bookings.length) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
        <CalendarDays className="mx-auto text-slate-600" size={32} />
        <h3 className="mt-4 font-semibold text-white">
          No bookings yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Your recent appointments will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900/80 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4 font-medium">Customer</th>
              <th className="px-5 py-4 font-medium">Service</th>
              <th className="px-5 py-4 font-medium">Date</th>
              <th className="px-5 py-4 font-medium">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {bookings.map((booking) => (
              <tr key={booking._id} className="hover:bg-slate-800/40">
                <td className="px-5 py-4 font-medium text-white">
                  {getCustomerName(booking)}
                </td>

                <td className="px-5 py-4 text-slate-400">
                  {getServiceName(booking)}
                </td>

                <td className="px-5 py-4 text-slate-400">
                  {booking.startAt
                    ? new Date(booking.startAt).toLocaleString()
                    : "—"}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(booking.status)}`}
                  >
                    {booking.status?.replace("_", " ") || "UNKNOWN"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
