
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const initialForm = {
  name: "",
  description: "",
  category: "",
  durationMinutes: 30,
  price: 0,
  currency: "INR",
  status: "ACTIVE",
};

export default function ServiceFormModal({
  isOpen,
  onClose,
  onSubmit,
  service,
  loading,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setForm(
        service
          ? {
              name: service.name || "",
              description: service.description || "",
              category: service.category || "",
              durationMinutes: service.durationMinutes || 30,
              price: service.price ?? 0,
              currency: service.currency || "INR",
              status: service.status || "ACTIVE",
            }
          : initialForm
      );

      setError("");
    }
  }, [isOpen, service]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const duration = Number(form.durationMinutes);
    const price = Number(form.price);

    if (!form.name.trim()) {
      setError("Service name is required.");
      return;
    }

    if (!Number.isInteger(duration) || duration < 15 || duration % 15 !== 0) {
      setError("Duration must be a multiple of 15 minutes.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid service price.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      durationMinutes: duration,
      price,
      currency: form.currency,
      status: form.status,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save this service. Please try again."
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {service ? "Edit Service" : "Create Service"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Configure the service customers can book.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div>
            <label className={labelClass}>Service Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Haircut"
              maxLength={100}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what this service includes..."
              rows={3}
              maxLength={1000}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Hair, Consultation, Fitness"
              maxLength={60}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Duration (minutes) *</label>
              <input
                type="number"
                name="durationMinutes"
                min="15"
                step="15"
                value={form.durationMinutes}
                onChange={handleChange}
                required
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-500">
                Use multiples of 15 minutes.
              </p>
            </div>

            <div>
              <label className={labelClass}>Price *</label>
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Currency</label>
              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : service
                  ? "Save Changes"
                  : "Create Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
