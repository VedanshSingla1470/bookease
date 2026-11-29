
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Star,
  MessageSquare,
  Search,
  RefreshCw,
  Send,
  Eye,
  EyeOff,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import {
  getManagedReviews,
  updateReviewStatus,
  respondToReview,
} from "../../services/review.service";

const PAGE_SIZE = 10;

function unwrap(response) {
  return response?.data ?? response;
}

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors.map((item) => item.message).join(", ");
  }

  return error.response?.data?.message || "Something went wrong.";
}

function getPersonName(person) {
  if (!person) return "Customer";

  if (typeof person === "string") return person;

  return (
    [person.firstName, person.lastName].filter(Boolean).join(" ") ||
    person.name ||
    person.email ||
    "Customer"
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function RatingStars({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Number(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-slate-600"
          }
        />
      ))}
    </div>
  );
}

function ReviewStatus({ status }) {
  const published = status === "PUBLISHED";

  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
        published
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
          : "border-slate-600 bg-slate-700/40 text-slate-300"
      }`}
    >
      {published ? "Published" : "Hidden"}
    </span>
  );
}

function ReviewCard({
  review,
  onStatusChange,
  onRespond,
  busy,
}) {
  const [response, setResponse] = useState(
    review.businessResponse || ""
  );

  const [editingResponse, setEditingResponse] = useState(false);

  const customerName = getPersonName(review.customer);
  const serviceName =
    review.service?.name || review.serviceSnapshot?.name || "Service";

  const handleResponse = async (event) => {
    event.preventDefault();

    const trimmed = response.trim();
    if (!trimmed) return;

    await onRespond(review._id, trimmed);
    setEditingResponse(false);
  };

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold text-white">
              {customerName}
            </h3>
            <ReviewStatus status={review.status} />
          </div>

          {review.customer?.email && (
            <p className="mt-1 text-xs text-slate-500">
              {review.customer.email}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <RatingStars rating={review.rating} />
            <span className="text-sm text-slate-400">
              {review.rating}/5
            </span>
            <span className="text-xs text-slate-500">
              {formatDate(review.createdAt)}
            </span>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-sm font-medium text-slate-300">
            {serviceName}
          </p>
          {review.staff && (
            <p className="mt-1 text-xs text-slate-500">
              Staff: {getPersonName(review.staff.user || review.staff)}
            </p>
          )}
        </div>
      </div>

      {review.title && (
        <h4 className="mt-5 font-medium text-white">
          {review.title}
        </h4>
      )}

      {review.comment && (
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
          {review.comment}
        </p>
      )}

      <div className="mt-5 border-t border-slate-800 pt-4">
        {review.businessResponse && !editingResponse ? (
          <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-indigo-300">
                Business response
              </p>
              <button
                type="button"
                onClick={() => setEditingResponse(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300"
              >
                Edit response
              </button>
            </div>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
              {review.businessResponse}
            </p>
          </div>
        ) : (
          <form onSubmit={handleResponse} className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
              {editingResponse ? "Update your response" : "Respond to this review"}
            </label>

            <textarea
              value={response}
              onChange={(event) => setResponse(event.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Thank the customer or address their feedback..."
              className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {response.length}/2000 characters
              </span>

              <div className="flex gap-2">
                {editingResponse && (
                  <button
                    type="button"
                    onClick={() => {
                      setResponse(review.businessResponse || "");
                      setEditingResponse(false);
                    }}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  disabled={busy || !response.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {busy ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                  {editingResponse ? "Update response" : "Send response"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-4">
        {review.status === "PUBLISHED" ? (
          <button
            type="button"
            onClick={() => onStatusChange(review._id, "HIDDEN")}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <EyeOff size={15} />
            Hide review
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onStatusChange(review._id, "PUBLISHED")}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 px-3 py-2 text-sm text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-50"
          >
            <Eye size={15} />
            Publish review
          </button>
        )}
      </div>
    </article>
  );
}

export default function ReviewsPage() {
  const { selectedOrganization } = useOrganization();

  const organizationId =
    selectedOrganization?._id || selectedOrganization?.id;

  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState("ALL");
  const [rating, setRating] = useState("ALL");
  const [search, setSearch] = useState("");

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReviews = useCallback(
    async (page = 1) => {
      if (!organizationId) {
        setReviews([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = {
          page,
          limit: PAGE_SIZE,
        };

        if (status !== "ALL") params.status = status;
        if (rating !== "ALL") params.rating = rating;

        const response = unwrap(
          await getManagedReviews(organizationId, params)
        );

        const data = response?.data ?? response;

        setReviews(
          Array.isArray(data?.reviews)
            ? data.reviews
            : Array.isArray(data)
              ? data
              : []
        );

        setPagination({
          page: data?.pagination?.page ?? page,
          totalPages: data?.pagination?.totalPages ?? 1,
          total: data?.pagination?.total ?? data?.total ?? 0,
        });
      } catch (err) {
        setError(getErrorMessage(err));
        setReviews([]);
      } finally {
        setLoading(false);
      }
    },
    [organizationId, status, rating]
  );

  useEffect(() => {
    loadReviews(1);
  }, [loadReviews]);

  const filteredReviews = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return reviews;

    return reviews.filter((review) => {
      const customer = getPersonName(review.customer);
      const service = review.service?.name || "";
      const text = `${review.title || ""} ${review.comment || ""}`;

      return `${customer} ${service} ${text}`
        .toLowerCase()
        .includes(term);
    });
  }, [reviews, search]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return "—";

    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const handleStatusChange = async (reviewId, nextStatus) => {
    setBusyId(reviewId);
    setError("");
    setSuccess("");

    try {
      await updateReviewStatus(organizationId, reviewId, nextStatus);

      setSuccess(
        nextStatus === "PUBLISHED"
          ? "Review published successfully."
          : "Review hidden successfully."
      );

      await loadReviews(pagination.page);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleRespond = async (reviewId, responseText) => {
    setBusyId(reviewId);
    setError("");
    setSuccess("");

    try {
      await respondToReview(
        organizationId,
        reviewId,
        responseText
      );

      setSuccess("Business response saved.");
      await loadReviews(pagination.page);
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setBusyId(null);
    }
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
            Reviews & Ratings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage customer feedback and respond to reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadReviews(pagination.page)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Reviews in current page</p>
            <MessageSquare size={18} className="text-indigo-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {pagination.total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Average rating on page</p>
            <Star size={18} className="text-amber-400" />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <p className="text-3xl font-bold text-white">
              {averageRating}
            </p>
            {averageRating !== "—" && (
              <RatingStars rating={Math.round(Number(averageRating))} />
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Calculated from the currently loaded reviews.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Published on page</p>
            <Eye size={18} className="text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {reviews.filter((review) => review.status === "PUBLISHED").length}
          </p>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 md:grid-cols-3">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer or review..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
        >
          <option value="ALL">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="HIDDEN">Hidden</option>
        </select>

        <select
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
        >
          <option value="ALL">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} stars
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-slate-400">
            <LoaderCircle size={22} className="animate-spin" />
            Loading reviews...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-16 text-center">
            <MessageSquare
              size={36}
              className="mx-auto text-slate-600"
            />
            <p className="mt-4 font-medium text-white">
              No reviews found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Reviews will appear here when customers submit feedback.
            </p>
          </div>
        ) : (
          filteredReviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              busy={busyId === review._id}
              onStatusChange={handleStatusChange}
              onRespond={handleRespond}
            />
          ))
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 px-5 py-4">
        <p className="text-sm text-slate-500">
          Page {pagination.page} of {pagination.totalPages}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={pagination.page <= 1 || loading}
            onClick={() => loadReviews(pagination.page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <button
            type="button"
            disabled={
              pagination.page >= pagination.totalPages || loading
            }
            onClick={() => loadReviews(pagination.page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
