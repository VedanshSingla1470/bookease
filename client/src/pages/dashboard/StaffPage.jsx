
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Power,
  X,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Users,
  Mail,
  BriefcaseBusiness,
  Palette,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import {
  getStaff,
  createStaff,
  updateStaff,
  updateStaffStatus,
} from "../../services/staff.service";

const emptyForm = {
  email: "",
  jobTitle: "",
  bio: "",
  specialties: "",
  calendarColor: "#2563EB",
};

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors.map((item) => item.message).join(", ");
  }

  return (
    error.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

function getStaffName(member) {
  const user = member.user || {};

  return (
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "Staff member"
  );
}

function StaffModal({ staff, onClose, onSave, saving }) {
  const [form, setForm] = useState(
    staff
      ? {
          email: staff.user?.email || "",
          jobTitle: staff.jobTitle || "",
          bio: staff.bio || "",
          specialties: (staff.specialties || []).join(", "),
          calendarColor: staff.calendarColor || "#2563EB",
        }
      : emptyForm
  );

  const [error, setError] = useState("");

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

    if (!staff && !form.email.trim()) {
      setError("Please enter the staff member's registered email.");
      return;
    }

    if (
      form.calendarColor &&
      !/^#[0-9A-Fa-f]{6}$/.test(form.calendarColor)
    ) {
      setError("Please enter a valid hex color, such as #2563EB.");
      return;
    }

    const specialties = form.specialties
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (specialties.length > 20) {
      setError("You can add a maximum of 20 specialties.");
      return;
    }

    if (specialties.some((item) => item.length > 80)) {
      setError("Each specialty must be 80 characters or fewer.");
      return;
    }

    const payload = {
      jobTitle: form.jobTitle.trim(),
      bio: form.bio.trim(),
      specialties,
      calendarColor: form.calendarColor,
    };

    if (!staff) {
      payload.email = form.email.trim().toLowerCase();
    }

    try {
      await onSave(payload);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {staff ? "Edit staff profile" : "Add staff member"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {staff
                ? "Update this member's professional details."
                : "Add an existing BookEase user to your organization."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {!staff && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Registered email *
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                maxLength={255}
                required
                placeholder="staff@example.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
              />
              <p className="mt-1 text-xs text-slate-500">
                The person must already have a BookEase account.
              </p>
            </div>
          )}

          {staff && (
            <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
              <p className="text-xs text-slate-500">Staff account</p>
              <p className="mt-1 text-sm text-white">
                {staff.user?.email || "Email unavailable"}
              </p>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Job title
            </label>
            <input
              name="jobTitle"
              value={form.jobTitle}
              onChange={handleChange}
              maxLength={100}
              placeholder="e.g. Senior Stylist"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Bio
            </label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              placeholder="A short introduction about this staff member..."
              className="w-full resize-none rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Specialties
            </label>
            <input
              name="specialties"
              value={form.specialties}
              onChange={handleChange}
              placeholder="Haircut, Styling, Coloring"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
            />
            <p className="mt-1 text-xs text-slate-500">
              Separate specialties with commas. Maximum 20.
            </p>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
              <Palette size={15} />
              Calendar color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="calendarColor"
                value={form.calendarColor}
                onChange={handleChange}
                className="h-11 w-14 cursor-pointer rounded-lg border border-slate-700 bg-slate-950 p-1"
              />
              <input
                value={form.calendarColor}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    calendarColor: event.target.value,
                  }))
                }
                maxLength={7}
                className="w-32 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {saving ? "Saving..." : staff ? "Save changes" : "Add staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StaffPage() {
  const { selectedOrganization } = useOrganization();

  const organizationId =
    selectedOrganization?._id || selectedOrganization?.id;

  const [staffMembers, setStaffMembers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [actionId, setActionId] = useState(null);

  const loadStaff = useCallback(async () => {
    if (!organizationId) return;

    setLoading(true);
    setPageError("");

    try {
      const response = await getStaff(organizationId, {
        page,
        limit: 10,
        status,
        ...(search.trim() ? { search: search.trim() } : {}),
      });

      const result = response.data ?? response;
      const list = result.staff ?? [];

      setStaffMembers(list);

      setPagination(
        result.pagination ?? {
          page,
          limit: 10,
          total: list.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        }
      );
    } catch (error) {
      setPageError(getErrorMessage(error));
      setStaffMembers([]);
    } finally {
      setLoading(false);
    }
  }, [organizationId, page, search, status]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const openCreateModal = () => {
    setEditingStaff(null);
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingStaff(member);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingStaff(null);
  };

  const handleSave = async (payload) => {
    setSaving(true);

    try {
      if (editingStaff) {
        await updateStaff(
          organizationId,
          editingStaff._id,
          payload
        );
      } else {
        await createStaff(organizationId, payload);
      }

      setModalOpen(false);
      setEditingStaff(null);

      if (page === 1) {
        await loadStaff();
      } else {
        setPage(1);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (member) => {
    const nextStatus =
      member.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    setActionId(member._id);
    setPageError("");

    try {
      await updateStaffStatus(
        organizationId,
        member._id,
        nextStatus
      );

      await loadStaff();
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setActionId(null);
    }
  };

  if (!organizationId) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
        <Users className="mx-auto mb-3 text-slate-500" size={32} />
        <p className="text-slate-300">
          Select a business workspace to manage staff.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Staff</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage your team and their professional profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          <Plus size={18} />
          Add staff member
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Staff shown</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {staffMembers.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Total staff</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {pagination.total ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-400">Current page</p>
          <p className="mt-2 text-2xl font-bold text-white">
            {pagination.page ?? page} / {pagination.totalPages ?? 1}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {pageError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {pageError}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-slate-400">
            <LoaderCircle className="animate-spin" size={22} />
            Loading staff...
          </div>
        ) : staffMembers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <Users size={36} className="mb-3 text-slate-600" />
            <h3 className="font-semibold text-white">No staff members found</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Add a team member or change your search and status filters.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Add your first staff member
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="border-b border-slate-800 bg-slate-950/50">
                  <tr className="text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4 font-medium">Staff member</th>
                    <th className="px-6 py-4 font-medium">Job title</th>
                    <th className="px-6 py-4 font-medium">Specialties</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {staffMembers.map((member) => (
                    <tr
                      key={member._id}
                      className="transition hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                            style={{
                              backgroundColor:
                                member.calendarColor || "#2563EB",
                            }}
                          >
                            {getStaffName(member).charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="font-medium text-white">
                              {getStaffName(member)}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <Mail size={12} />
                              {member.user?.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="flex items-center gap-2 text-sm text-slate-300">
                          <BriefcaseBusiness
                            size={14}
                            className="text-slate-500"
                          />
                          {member.jobTitle || "—"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex max-w-xs flex-wrap gap-1.5">
                          {(member.specialties || []).length > 0 ? (
                            member.specialties.slice(0, 3).map((specialty) => (
                              <span
                                key={specialty}
                                className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300"
                              >
                                {specialty}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-slate-500">—</span>
                          )}

                          {member.specialties?.length > 3 && (
                            <span className="text-xs text-slate-500">
                              +{member.specialties.length - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            member.status === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(member)}
                            title="Edit staff profile"
                            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-indigo-500 hover:text-indigo-400"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStatusToggle(member)}
                            disabled={actionId === member._id}
                            title={
                              member.status === "ACTIVE"
                                ? "Deactivate staff"
                                : "Activate staff"
                            }
                            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:border-amber-500 hover:text-amber-400 disabled:opacity-50"
                          >
                            {actionId === member._id ? (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Power size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-800 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing {staffMembers.length} of {pagination.total ?? staffMembers.length} staff members
              </p>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage || loading}
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-2 text-sm text-slate-400">
                  Page {pagination.page ?? page} of {pagination.totalPages ?? 1}
                </span>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <StaffModal
          staff={editingStaff}
          onClose={closeModal}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
}
