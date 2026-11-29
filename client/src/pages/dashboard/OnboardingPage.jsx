
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";

import { createOrganization } from "../../services/organization.service";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  name: "",
  industry: "",
  description: "",
  contactEmail: "",
  phone: "",
  website: "",
  timezone: "Asia/Kolkata",
  address: {
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  },
};

const industries = [
  "Healthcare",
  "Fitness",
  "Beauty and Wellness",
  "Education",
  "Professional Services",
  "Automotive",
  "Hospitality",
  "Other",
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(() => ({
    ...initialForm,
    contactEmail: user?.email || "",
  }));

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const updateAddress = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      address: {
        ...current.address,
        [name]: value,
      },
    }));
  };

  const handleNext = (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your business name.");
      return;
    }

    if (!form.industry) {
      setError("Please select your business industry.");
      return;
    }

    setStep(2);
  };


const handleSubmit = async (event) => {
  event.preventDefault();
  setError("");

  if (!form.contactEmail.trim()) {
    setError("Please enter your business contact email.");
    return;
  }

  setLoading(true);

  try {
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      industry: form.industry,
      contactEmail: form.contactEmail.trim(),
      timezone: form.timezone,
    };

    // Include optional fields only when provided.
    if (form.phone.trim()) {
      payload.phone = form.phone.trim();
    }

    if (form.website.trim()) {
      payload.website = form.website.trim();
    }

    const address = Object.fromEntries(
      Object.entries(form.address)
        .map(([key, value]) => [key, value.trim()])
        .filter(([key, value]) => value !== "")
    );

    if (Object.keys(address).length > 0) {
      payload.address = address;
    }

    await createOrganization(payload);

    navigate("/dashboard", { replace: true });
  } catch (err) {
    const validationErrors = err.response?.data?.errors;

    setError(
      Array.isArray(validationErrors)
        ? validationErrors.map((item) => item.message).join(", ")
        : err.response?.data?.message ||
          "Unable to create your workspace. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600">
            <Building2 size={22} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              Book<span className="text-indigo-400">Ease</span>
            </h1>
            <p className="text-xs text-slate-500">
              Business workspace setup
            </p>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-sm font-medium text-indigo-400">
            STEP {step} OF 2
          </p>

          <div className="mt-3 flex gap-2">
            <div
              className={`h-1.5 flex-1 rounded-full ${
                step >= 1 ? "bg-indigo-500" : "bg-slate-800"
              }`}
            />
            <div
              className={`h-1.5 flex-1 rounded-full ${
                step >= 2 ? "bg-indigo-500" : "bg-slate-800"
              }`}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          {step === 1 ? (
            <>
              <h2 className="text-2xl font-bold">
                Tell us about your business
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Let's start with the basic information about your workspace.
              </p>

              {error && (
                <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleNext} className="mt-7 space-y-5">
                <div>
                  <label className={labelClass}>Business name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    required
                    maxLength={120}
                    placeholder="e.g. Urban Fitness Studio"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Industry *</label>
                  <select
                    name="industry"
                    value={form.industry}
                    onChange={updateField}
                    required
                    className={inputClass}
                  >
                    <option value="">Select your industry</option>
                    {industries.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Business description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    rows={4}
                    maxLength={1000}
                    placeholder="Tell customers what your business offers..."
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold transition hover:bg-indigo-500"
                >
                  Continue <ArrowRight size={18} />
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold">
                Business contact details
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Add your contact information and business location.
              </p>

              {error && (
                <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label className={labelClass}>
                    Business email *
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={form.contactEmail}
                    onChange={updateField}
                    required
                    maxLength={255}
                    className={inputClass}
                    placeholder="business@example.com"
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    maxLength={30}
                    className={inputClass}
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div>
                  <label className={labelClass}>Website</label>
                  <input
                    type="url"
                    name="website"
                    value={form.website}
                    onChange={updateField}
                    maxLength={255}
                    className={inputClass}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="border-t border-slate-800 pt-5">
                  <h3 className="mb-4 font-semibold">
                    Business address
                  </h3>

                  <div className="space-y-4">
                    <input
                      name="addressLine1"
                      value={form.address.addressLine1}
                      onChange={updateAddress}
                      maxLength={200}
                      placeholder="Address line 1"
                      className={inputClass}
                    />

                    <input
                      name="addressLine2"
                      value={form.address.addressLine2}
                      onChange={updateAddress}
                      maxLength={200}
                      placeholder="Address line 2 (optional)"
                      className={inputClass}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        name="city"
                        value={form.address.city}
                        onChange={updateAddress}
                        placeholder="City"
                        maxLength={100}
                        className={inputClass}
                      />

                      <input
                        name="state"
                        value={form.address.state}
                        onChange={updateAddress}
                        placeholder="State"
                        maxLength={100}
                        className={inputClass}
                      />

                      <input
                        name="postalCode"
                        value={form.address.postalCode}
                        onChange={updateAddress}
                        placeholder="Postal code"
                        maxLength={20}
                        className={inputClass}
                      />

                      <input
                        name="country"
                        value={form.address.country}
                        onChange={updateAddress}
                        placeholder="Country"
                        maxLength={100}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Business timezone
                  </label>
                  <select
                    name="timezone"
                    value={form.timezone}
                    onChange={updateField}
                    className={inputClass}
                  >
                    <option value="Asia/Kolkata">
                      India — Asia/Kolkata
                    </option>
                    <option value="Asia/Dubai">
                      UAE — Asia/Dubai
                    </option>
                    <option value="Europe/London">
                      UK — Europe/London
                    </option>
                    <option value="America/New_York">
                      US Eastern — America/New_York
                    </option>
                    <option value="America/Los_Angeles">
                      US Pacific — America/Los_Angeles
                    </option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setStep(1);
                    }}
                    disabled={loading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 py-3 font-semibold text-slate-300 transition hover:bg-slate-800"
                  >
                    <ArrowLeft size={18} /> Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Creating workspace...payload
                      </>
                    ) : (
                      <>
                        Create workspace <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Your workspace creator account will automatically become its owner.
        </p>
      </div>
    </div>
  );
}
