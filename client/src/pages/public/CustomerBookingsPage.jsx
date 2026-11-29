
import { useCallback, useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    MapPin,
    XCircle,
    Star,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import {
    getCustomerBookings,
    cancelCustomerBooking,
    submitCustomerReview,
} from "../../services/customer.service";

const filters = [
    { label: "All", value: "ALL" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Cancelled", value: "CANCELLED" },
    { label: "No-show", value: "NO_SHOW" },
];

const statusStyles = {
    CONFIRMED: "bg-blue-50 text-blue-700",
    COMPLETED: "bg-green-50 text-green-700",
    CANCELLED: "bg-red-50 text-red-700",
    NO_SHOW: "bg-amber-50 text-amber-700",
};

const getId = (value) => value?._id || value?.id || value;

const formatDate = (value, timezone) => {
    if (!value) return "Date unavailable";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: timezone || "Asia/Kolkata",
    });
};

function ReviewDialog({ booking, onClose, onSubmit, submitting }) {
    const [rating, setRating] = useState(5);
    const [title, setTitle] = useState("");
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!comment.trim()) {
            setError("Please enter your review.");
            return;
        }

        try {
            await onSubmit({
                bookingId: getId(booking),
                rating,
                title: title.trim(),
                comment: comment.trim(),
            });
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to submit your review."
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">
                        Review your appointment
                    </h2>
                    <button type="button" onClick={onClose}>
                        <XCircle className="text-gray-400" />
                    </button>
                </div>

                <p className="mt-2 text-sm text-gray-500">
                    Share your experience with {booking.organization?.name || "this business"}.
                </p>

                <div className="my-6">
                    <p className="mb-2 text-sm font-medium text-gray-700">
                        Your rating
                    </p>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                type="button"
                                key={value}
                                onClick={() => setRating(value)}
                                aria-label={`Rate ${value} stars`}
                            >
                                <Star
                                    size={30}
                                    className={
                                        value <= rating
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-gray-300"
                                    }
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <label className="mb-4 block">
                    <span className="mb-2 block text-sm font-medium text-gray-700">
                        Review title (optional)
                    </span>
                    <input
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        maxLength={120}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                        placeholder="How was your experience?"
                    />
                </label>

                <label className="block">
                    <span className="mb-2 block text-sm font-medium text-gray-700">
                        Your review
                    </span>
                    <textarea
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        rows={4}
                        maxLength={2000}
                        required
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                        placeholder="Tell others about your experience..."
                    />
                </label>

                {error && (
                    <p className="mt-3 text-sm text-red-600">{error}</p>
                )}

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        {submitting ? "Submitting..." : "Submit review"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function CustomerBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [filter, setFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [reviewBooking, setReviewBooking] = useState(null);
    const [submittingReview, setSubmittingReview] = useState(false);
    const [cancellingId, setCancellingId] = useState(null);

    const loadBookings = useCallback(async (showRefresh = false) => {
        if (showRefresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        try {
            const response = await getCustomerBookings({
                status: filter,
                page: 1,
                limit: 50,
            });

            const data = response?.data ?? response;
            setBookings(
                Array.isArray(data?.bookings)
                    ? data.bookings
                    : Array.isArray(data)
                        ? data
                        : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your appointments."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [filter]);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    const handleCancel = async (booking) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        const organizationId = getId(booking.organization);
        const bookingId = getId(booking);

        if (!organizationId || !bookingId) {
            setError("Booking information is incomplete.");
            return;
        }

        setCancellingId(bookingId);
        setError("");

        try {
            await cancelCustomerBooking(
                organizationId,
                bookingId,
                "Cancelled by customer"
            );

            await loadBookings(true);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to cancel this appointment."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const handleReviewSubmit = async (payload) => {
        const organizationId = getId(reviewBooking?.organization);

        if (!organizationId) {
            throw new Error("Organization information is unavailable.");
        }

        setSubmittingReview(true);

        try {
            await submitCustomerReview(organizationId, payload);
            setReviewBooking(null);
            await loadBookings(true);
        } finally {
            setSubmittingReview(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-6xl px-5 py-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        My Appointments
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage your bookings and review your experiences.
                    </p>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        {filters.map((item) => (
                            <button
                                key={item.value}
                                onClick={() => setFilter(item.value)}
                                className={`rounded-full px-4 py-2 text-sm font-medium ${filter === item.value
                                    ? "bg-indigo-600 text-white"
                                    : "border border-gray-200 bg-white text-gray-600 hover:border-indigo-300"
                                    }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => loadBookings(true)}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600"
                    >
                        <RefreshCw
                            size={15}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center py-20">
                        <LoaderCircle className="animate-spin text-indigo-600" size={30} />
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
                        <CalendarDays className="mx-auto text-gray-300" size={42} />
                        <h2 className="mt-4 font-semibold text-gray-900">
                            No appointments found
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Your appointments will appear here once you make a booking.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((booking) => {
                            const bookingId = getId(booking);
                            const organization = booking.organization || {};
                            const service =
                                booking.serviceSnapshot || booking.service || {};
                            const staff = booking.staff || {};

                            const canCancel =
                                booking.status === "CONFIRMED" &&
                                new Date(booking.startAt).getTime() > Date.now();

                            const canReview =
                                booking.status === "COMPLETED" &&
                                !booking.hasReview;
                                
                            return (
                                <article
                                    key={bookingId}
                                    className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900">
                                                {organization.name || "Business"}
                                            </h2>
                                            <p className="mt-1 text-sm text-gray-500">
                                                {service.name || "Appointment"}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status] ||
                                                "bg-gray-100 text-gray-600"
                                                }`}
                                        >
                                            {(booking.status || "UNKNOWN").replace("_", " ")}
                                        </span>
                                    </div>

                                    <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                                        <div className="flex items-start gap-2 text-gray-600">
                                            <CalendarDays
                                                size={17}
                                                className="mt-0.5 shrink-0 text-gray-400"
                                            />
                                            <span>
                                                {formatDate(
                                                    booking.startAt,
                                                    booking.timezone || organization.timezone
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-start gap-2 text-gray-600">
                                            <Clock
                                                size={17}
                                                className="mt-0.5 shrink-0 text-gray-400"
                                            />
                                            <span>
                                                {service.durationMinutes
                                                    ? `${service.durationMinutes} minutes`
                                                    : "Duration unavailable"}
                                            </span>
                                        </div>

                                        {organization.address?.city && (
                                            <div className="flex items-start gap-2 text-gray-600">
                                                <MapPin
                                                    size={17}
                                                    className="mt-0.5 shrink-0 text-gray-400"
                                                />
                                                <span>
                                                    {organization.address.city}
                                                    {organization.address.state
                                                        ? `, ${organization.address.state}`
                                                        : ""}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                                        <p className="text-sm text-gray-500">
                                            {staff.jobTitle
                                                ? `Staff: ${staff.jobTitle}`
                                                : "Booking reference: " + String(bookingId).slice(-8)}
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {canCancel && (
                                                <button
                                                    onClick={() => handleCancel(booking)}
                                                    disabled={cancellingId === bookingId}
                                                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    {cancellingId === bookingId
                                                        ? "Cancelling..."
                                                        : "Cancel booking"}
                                                </button>
                                            )}

                                            {canReview && (
                                                <button
                                                    onClick={() => setReviewBooking(booking)}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                                                >
                                                    <Star size={15} />
                                                    Write a review
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>

            {reviewBooking && (
                <ReviewDialog
                    booking={reviewBooking}
                    onClose={() => setReviewBooking(null)}
                    onSubmit={handleReviewSubmit}
                    submitting={submittingReview}
                />
            )}
        </div>
    );
}
