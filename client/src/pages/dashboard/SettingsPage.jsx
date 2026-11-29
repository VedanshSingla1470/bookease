
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  Save,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import { updateOrganization } from "../../services/organization.service";

const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];

function createForm(organization) {
  const address = organization?.address || {};

  return {
    name: organization?.name || "",
    description: organization?.description || "",
    industry: organization?.industry || "",
    contactEmail: organization?.contactEmail || "",
    phone: organization?.phone || "",
    website: organization?.website || "",
    timezone: organization?.timezone || "Asia/Kolkata",
    address: {
      addressLine1: address.addressLine1 || "",
      addressLine2: address.addressLine2 || "",
      city: address.city || "",
      state: address.state || "",
      postalCode: address.postalCode || "",
      country: address.country || "India",
    },
  };
}

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors.map((item) => item.message).join(", ");
  }

  return error.response?.data?.message || "Unable to save organization settings.";
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  maxLength,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-300"
      >
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500"
      />
    </div>
  );
}

function Section({ title, description, icon, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-start gap-3 border-b border-slate-800 px-5 py-4">
        <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
          {icon}
        </div>

        <div>
          <h2 className="font-semibold text-white">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const { selectedOrganization } = useOrganization();

  const organizationId =
    selectedOrganization?._id || selectedOrganization?.id;

  const [form, setForm] = useState(() =>
    createForm(selectedOrganization)
  );

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setForm(createForm(selectedOrganization));
    setError("");
    setSuccess("");
  }, [selectedOrganization]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateAddressField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      address: {
        ...previous.address,
        [name]: value,
      },
    }));
  };

  const handleReset = () => {
    setForm(createForm(selectedOrganization));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!organizationId) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      industry: form.industry.trim(),
      contactEmail: form.contactEmail.trim(),
      phone: form.phone.trim(),
      website: form.website.trim(),
      timezone: form.timezone,
      address: {
        addressLine1: form.address.addressLine1.trim(),
        addressLine2: form.address.addressLine2.trim(),
        city: form.address.city.trim(),
        state: form.address.state.trim(),
        postalCode: form.address.postalCode.trim(),
        country: form.address.country.trim(),
      },
    };

    try {
      await updateOrganization(organizationId, payload);

      setSuccess("Organization settings updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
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
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Organization Settings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage your business profile and contact information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Reset changes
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

      <form onSubmit={handleSubmit} className="space-y-5">
        <Section
          title="Business profile"
          description="Basic information customers use to identify your business."
          icon={<Building2 size={19} />}
        >
          <div className="sm:col-span-2">
            <Field
              label="Business name"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Your business name"
              required
              maxLength={120}
            />
          </div>

          <Field
            label="Industry"
            name="industry"
            value={form.industry}
            onChange={updateField}
            placeholder="e.g. Healthcare, Salon, Fitness"
            maxLength={100}
          />

          <div>
            <label
              htmlFor="timezone"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Business timezone
            </label>

            <select
              id="timezone"
              name="timezone"
              value={form.timezone}
              onChange={updateField}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            >
              {TIMEZONES.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
              {!TIMEZONES.includes(form.timezone) && (
                <option value={form.timezone}>{form.timezone}</option>
              )}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Business description
            </label>

            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={updateField}
              rows={4}
              maxLength={1000}
              placeholder="Describe your business and the services you provide..."
              className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500"
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {form.description.length}/1000
            </p>
          </div>
        </Section>

        <Section
          title="Contact information"
          description="How customers and visitors can contact your business."
          icon={<Mail size={19} />}
        >
          <Field
            label="Business email"
            name="contactEmail"
            type="email"
            value={form.contactEmail}
            onChange={updateField}
            placeholder="contact@example.com"
            required
            maxLength={255}
          />

          <Field
            label="Phone number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={updateField}
            placeholder="+91 98765 43210"
            maxLength={30}
          />

          <div className="sm:col-span-2">
            <Field
              label="Website"
              name="website"
              type="url"
              value={form.website}
              onChange={updateField}
              placeholder="https://example.com"
              maxLength={255}
            />
          </div>
        </Section>

        <Section
          title="Business address"
          description="Your organization's registered or customer-facing address."
          icon={<MapPin size={19} />}
        >
          <div className="sm:col-span-2">
            <Field
              label="Address line 1"
              name="addressLine1"
              value={form.address.addressLine1}
              onChange={updateAddressField}
              placeholder="Building, street and locality"
              maxLength={200}
            />
          </div>

          <div className="sm:col-span-2">
            <Field
              label="Address line 2"
              name="addressLine2"
              value={form.address.addressLine2}
              onChange={updateAddressField}
              placeholder="Apartment, suite or landmark (optional)"
              maxLength={200}
            />
          </div>

          <Field
            label="City"
            name="city"
            value={form.address.city}
            onChange={updateAddressField}
            placeholder="City"
            maxLength={100}
          />

          <Field
            label="State"
            name="state"
            value={form.address.state}
            onChange={updateAddressField}
            placeholder="State"
            maxLength={100}
          />

          <Field
            label="Postal code"
            name="postalCode"
            value={form.address.postalCode}
            onChange={updateAddressField}
            placeholder="Postal code"
            maxLength={20}
          />

          <Field
            label="Country"
            name="country"
            value={form.address.country}
            onChange={updateAddressField}
            placeholder="Country"
            maxLength={100}
          />
        </Section>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            Discard changes
          </button>

          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save settings
          </button>
        </div>
      </form>
    </div>
  );
}
