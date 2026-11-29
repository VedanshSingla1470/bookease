
import { useCallback, useEffect, useState } from "react";
import { Search, RefreshCw, Building2 } from "lucide-react";

import {
  getPlatformOrganizations,
  updatePlatformOrganizationStatus,
} from "../../services/platformAdmin.service";

export default function PlatformOrganizationsPage() {
  const [organizations, setOrganizations] = useState([]);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrganizations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getPlatformOrganizations({
        page,
        limit: 10,
        search,
        status,
      });

      setOrganizations(result.organizations || []);
      setPagination(result.pagination || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load organizations."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    loadOrganizations();
  }, [loadOrganizations]);

  const changeStatus = async (organization) => {
    const nextStatus =
      organization.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";

    if (
      !window.confirm(
        `Are you sure you want to ${nextStatus.toLowerCase()} ${organization.name}?`
      )
    ) {
      return;
    }

    try {
      await updatePlatformOrganizationStatus(
        organization._id,
        nextStatus
      );

      await loadOrganizations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update organization status."
      );
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Organizations
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View and manage all organizations registered on BookEase.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search organization name, slug, or email..."
            className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-300 bg-white px-4 py-3"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <button
          onClick={loadOrganizations}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 hover:bg-white"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-4 font-medium">Organization</th>
              <th className="px-5 py-4 font-medium">Contact</th>
              <th className="px-5 py-4 font-medium">Owner</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center">
                  Loading organizations...
                </td>
              </tr>
            ) : organizations.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                  No organizations found.
                </td>
              </tr>
            ) : (
              organizations.map((organization) => (
                <tr key={organization._id}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                        <Building2 size={18} />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {organization.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {organization.slug}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {organization.contactEmail || "—"}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {organization.createdBy
                      ? `${organization.createdBy.firstName || ""} ${organization.createdBy.lastName || ""}`.trim() ||
                        organization.createdBy.email
                      : "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      organization.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : organization.status === "SUSPENDED"
                          ? "bg-red-100 text-red-700"
                          : "bg-slate-100 text-slate-700"
                    }`}>
                      {organization.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {organization.status !== "ARCHIVED" && (
                      <button
                        onClick={() => changeStatus(organization)}
                        className={`font-semibold ${
                          organization.status === "ACTIVE"
                            ? "text-red-600 hover:text-red-800"
                            : "text-green-600 hover:text-green-800"
                        }`}
                      >
                        {organization.status === "ACTIVE"
                          ? "Suspend"
                          : "Reactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {pagination.total || 0} organizations
        </p>

        <div className="flex gap-2">
          <button
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="self-center text-sm text-slate-600">
            Page {pagination.page || page} of {pagination.totalPages || 1}
          </span>

          <button
            disabled={page >= (pagination.totalPages || 1) || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
