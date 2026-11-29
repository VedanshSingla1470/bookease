
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  UserRound,
  Building2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  MapPin,
} from "lucide-react";

import {
  getPublicOrganization,
  getPublicServices,
  getPublicStaff,
  getPublicAvailability,
  createPublicBooking,
} from "../../services/publicBooking.service";

const unwrap = (response, key) => {
  const data = response?.data ?? response;

  if (key && data?.[key] !== undefined) return data[key];

  return data;
};

const getId = (item) => item?._id || item?.id;

const formatPrice = (price, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(price || 0));

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const steps = [
  "Service",
  "Staff",
  "Date & Time",
  "Confirmation",
];

export default function PublicBookingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [organization, setOrganization] = useState(null);
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);

  const [selectedService, setSelectedService] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState("any");
  const [selectedDate, setSelectedDate] = useState(today());
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [availability, setAvailability] = useState([]);
  const [step, setStep] = useState(0);

  const [customerNotes, setCustomerNotes] = useState("");
  const [booking, setBooking] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const organizationId = getId(organization);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const organizationResponse = await getPublicOrganization(slug);
      const organizationData = unwrap(
        organizationResponse,
        "organization"
      );

      setOrganization(organizationData);

      const id = getId(organizationData);

      if (!id) {
        throw new Error("Business information is unavailable.");
      }

      const serviceResponse = await getPublicServices(id);
      const serviceData = unwrap(serviceResponse, "services");

      setServices(Array.isArray(serviceData) ? serviceData : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load this business."
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadStaff = async (serviceId) => {
    setLoadingStaff(true);
    setError("");

    try {
      const response = await getPublicStaff(organizationId, serviceId);
      const data = unwrap(response, "staff");

      setStaff(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load staff members."
      );
    } finally {
      setLoadingStaff(false);
    }
  };

  const loadAvailability = async () => {
    if (!selectedService || !selectedDate) return;

    setLoadingSlots(true);
    setError("");
    setSelectedSlot(null);

    try {
      const response = await getPublicAvailability(organizationId, {
        serviceId: getId(selectedService),
        staffId: selectedStaff === "any" ? "" : selectedStaff,
        date: selectedDate,
      });

      const data = unwrap(response, "slots");

      setAvailability(Array.isArray(data) ? data : []);
    } catch (err) {
      setAvailability([]);
      setError(
        err.response?.data?.message ||
          "Unable to load available appointment times."
      );
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (step === 2 && organizationId && selectedService) {
      loadAvailability();
    }
    // Availability is intentionally refreshed when the date, staff,
    // or booking step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selectedDate, selectedStaff]);

  const handleSelectService = async (service) => {
    setSelectedService(service);
    setSelectedStaff("any");
    setSelectedSlot(null);
    setAvailability([]);
    await loadStaff(getId(service));
    setStep(1);
  };

  const handleContinueToDate = () => {
    setStep(2);
  };

  const handleBooking = async () => {
    if (!selectedService || !selectedSlot) {
      setError("Please select an appointment time.");
      return;
    }

    const token = localStorage.getItem("bookease_token");

    if (!token) {
      const returnTo = `/book/${slug}`;
      navigate(`/login?redirect=${encodeURIComponent(returnTo)}`);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result = await createPublicBooking(organizationId, {
        serviceId: getId(selectedService),
        staffId: selectedStaff === "any" ? undefined : selectedStaff,
        startAt: selectedSlot.startAt,
        timezone: organization.timezone || "Asia/Kolkata",
        customerNotes: customerNotes.trim(),
      });

      const createdBooking =
        result?.data?.booking ||
        result?.booking ||
        result?.data ||
        result;

      setBooking(createdBooking);
      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Booking could not be completed. Please try another slot."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedAddress = useMemo(() => {
    const address = organization?.address;

    if (!address) return "";

    return [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
  }, [organization]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="animate-spin text-indigo-600" size={30} />
      </div>
    );
  }

  if (error && !organization) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center">
          <Building2 className="mx-auto text-gray-400" size={36} />
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Business unavailable
          </h1>
          <p className="mt-2 text-sm text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-5">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Building2 size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {organization?.name}
            </h1>
            <p className="text-sm text-gray-500">
              Book your appointment online
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex items-center justify-between gap-2">
          {steps.map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  index <= step
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {index < step ? <CheckCircle2 size={17} /> : index + 1}
              </div>

              <span
                className={`hidden text-xs font-medium sm:block ${
                  index <= step ? "text-indigo-700" : "text-gray-400"
                }`}
              >
                {label}
              </span>

              {index !== steps.length - 1 && (
                <div className="h-px flex-1 bg-gray-200" />
              )}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === 0 && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900">
              Choose a service
            </h2>
            <p className="mb-6 mt-1 text-sm text-gray-500">
              Select the service you would like to book.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              {services.map((service) => (
                <button
                  key={getId(service)}
                  onClick={() => handleSelectService(service)}
                  className="rounded-xl border border-gray-200 bg-white p-5 text-left transition hover:border-indigo-400 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {service.name}
                      </h3>
                      <p className="mt-2 text-sm text-gray-500">
                        {service.description || "Professional service"}
                      </p>
                    </div>

                    <ArrowRight
                      size={18}
                      className="shrink-0 text-gray-400"
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock size={15} />
                      {service.durationMinutes} min
                    </span>

                    <span className="font-semibold text-indigo-700">
                      {formatPrice(service.price, service.currency)}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {services.length === 0 && (
              <p className="rounded-xl bg-white p-6 text-sm text-gray-500">
                No services are currently available for booking.
              </p>
            )}
          </section>
        )}

        {step === 1 && (
          <section>
            <button
              onClick={() => setStep(0)}
              className="mb-5 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
            >
              <ArrowLeft size={16} />
              Back to services
            </button>

            <h2 className="text-2xl font-bold text-gray-900">
              Choose your staff member
            </h2>
            <p className="mb-6 mt-1 text-sm text-gray-500">
              Select a preferred staff member or let us find availability.
            </p>

            <div className="space-y-3">
              <button
                onClick={() => setSelectedStaff("any")}
                className={`w-full rounded-xl border bg-white p-4 text-left ${
                  selectedStaff === "any"
                    ? "border-indigo-500 ring-2 ring-indigo-100"
                    : "border-gray-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-indigo-50 p-3 text-indigo-600">
                    <UserRound size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      Any available staff member
                    </p>
                    <p className="text-sm text-gray-500">
                      Find the earliest available appointment.
                    </p>
                  </div>
                </div>
              </button>

              {loadingStaff ? (
                <div className="flex justify-center py-8">
                  <LoaderCircle className="animate-spin text-indigo-600" />
                </div>
              ) : (
                staff.map((member) => {
                  const memberId = getId(member);
                  const user = member.user || {};

                  const name =
                    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
                    member.name ||
                    "Staff member";

                  return (
                    <button
                      key={memberId}
                      onClick={() => setSelectedStaff(memberId)}
                      className={`w-full rounded-xl border bg-white p-4 text-left ${
                        selectedStaff === memberId
                          ? "border-indigo-500 ring-2 ring-indigo-100"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-gray-100 p-3 text-gray-600">
                          <UserRound size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {member.jobTitle || "Team member"}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <button
              onClick={handleContinueToDate}
              disabled={loadingStaff}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Continue
              <ArrowRight size={17} />
            </button>
          </section>
        )}

        {step === 2 && (
          <section>
            <button
              onClick={() => setStep(1)}
              className="mb-5 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
            >
              <ArrowLeft size={16} />
              Back to staff
            </button>

            <h2 className="text-2xl font-bold text-gray-900">
              Select date and time
            </h2>
            <p className="mb-6 mt-1 text-sm text-gray-500">
              Choose an available appointment slot.
            </p>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Appointment date
              </label>

              <input
                type="date"
                min={today()}
                value={selectedDate}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  setSelectedSlot(null);
                }}
                className="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
              />

              <div className="mt-7">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Available time slots
                </h3>

                {loadingSlots ? (
                  <div className="flex items-center gap-2 py-5 text-sm text-gray-500">
                    <LoaderCircle className="animate-spin" size={18} />
                    Finding available times...
                  </div>
                ) : availability.length === 0 ? (
                  <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                    No available slots for this date. Try another date.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {availability.map((slot, index) => {
                      const startAt =
                        typeof slot === "string"
                          ? slot
                          : slot.startAt || slot.startTime;

                      const slotKey = startAt || String(index);

                      const timeLabel = startAt
                        ? new Date(startAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone:
                              organization?.timezone || "Asia/Kolkata",
                          })
                        : slot.label || "Available";

                      return (
                        <button
                          key={slotKey}
                          onClick={() => setSelectedSlot({ ...slot, startAt })}
                          className={`rounded-lg border px-3 py-3 text-sm font-medium ${
                            selectedSlot?.startAt === startAt
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-gray-200 text-gray-700 hover:border-indigo-400"
                          }`}
                        >
                          {timeLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-7">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Notes for the business (optional)
                </label>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={customerNotes}
                  onChange={(event) => setCustomerNotes(event.target.value)}
                  placeholder="Any additional information..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              onClick={handleBooking}
              disabled={!selectedSlot || submitting || loadingSlots}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Confirming..." : "Confirm Appointment"}
              {submitting ? (
                <LoaderCircle className="animate-spin" size={17} />
              ) : (
                <ArrowRight size={17} />
              )}
            </button>
          </section>
        )}

        {step === 3 && (
          <section className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
              <CheckCircle2 size={36} />
            </div>

            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              Appointment confirmed!
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Your booking has been submitted successfully.
            </p>

            <div className="mt-7 space-y-3 rounded-xl bg-gray-50 p-5 text-left">
              <div>
                <p className="text-xs text-gray-500">Business</p>
                <p className="font-semibold text-gray-900">
                  {organization?.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Service</p>
                <p className="font-semibold text-gray-900">
                  {selectedService?.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Appointment</p>
                <p className="font-semibold text-gray-900">
                  {selectedSlot?.startAt
                    ? new Date(selectedSlot.startAt).toLocaleString()
                    : selectedDate}
                </p>
              </div>

              {booking?.bookingNumber && (
                <div>
                  <p className="text-xs text-gray-500">Booking reference</p>
                  <p className="font-semibold text-gray-900">
                    {booking.bookingNumber}
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="mt-7 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Go to Dashboard
            </button>
          </section>
        )}

        {organization && step !== 3 && (
          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="font-semibold text-gray-900">
              {organization.name}
            </h3>

            {organization.description && (
              <p className="mt-2 text-sm text-gray-500">
                {organization.description}
              </p>
            )}

            {selectedAddress && (
              <p className="mt-3 flex items-start gap-2 text-sm text-gray-500">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                {selectedAddress}
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
