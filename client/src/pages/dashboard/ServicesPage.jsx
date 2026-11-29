
import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Clock,
    RefreshCw,
    BriefcaseBusiness,
    Power,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import {
    getServices,
    createService,
    updateService,
    deleteService,
} from "../../services/service.service";

import ServiceFormModal from "../../components/dashboard/ServiceFormModal";

function getServiceList(response) {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.services)) return data.services;
    if (Array.isArray(data?.items)) return data.items;

    return [];
}

function formatPrice(price, currency = "INR") {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(Number(price || 0));
}

export default function ServicesPage() {
    const { selectedOrganization } = useOrganization();

    const organizationId =
        selectedOrganization?._id || selectedOrganization?.id;

    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [pageError, setPageError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedService, setSelectedService] = useState(null);

    const fetchServices = useCallback(async () => {
        if (!organizationId) {
            setServices([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setPageError("");

        try {
            const params = {
                page: 1,
                limit: 100,
            };

            if (search.trim()) params.search = search.trim();
            if (statusFilter) params.status = statusFilter;

            const response = await getServices(organizationId, params);
            setServices(getServiceList(response));
        } catch (err) {
            setPageError(
                err.response?.data?.message ||
                "Unable to load services. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [organizationId, search, statusFilter]);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    const openCreateModal = () => {
        setSelectedService(null);
        setModalOpen(true);
    };

    const openEditModal = (service) => {
        setSelectedService(service);
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;
        setModalOpen(false);
        setSelectedService(null);
    };

    const handleSaveService = async (payload) => {
        setSaving(true);

        try {
            if (selectedService) {
                const serviceId = selectedService._id || selectedService.id;

                await updateService(
                    organizationId,
                    serviceId,
                    payload
                );
            } else {
                await createService(organizationId, payload);
            }

            setModalOpen(false);
            setSelectedService(null);
            await fetchServices();
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (service) => {
        const serviceId = service._id || service.id;
        const nextStatus =
            service.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        try {
            await updateService(organizationId, serviceId, {
                status: nextStatus,
            });

            await fetchServices();
        } catch (err) {
            setPageError(
                err.response?.data?.message ||
                "Unable to update service status."
            );
        }
    };

    const handleDeleteService = async (service) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${service.name}"?`
        );

        if (!confirmed) return;

        try {
            const serviceId = service._id || service.id;

            await deleteService(organizationId, serviceId);
            await fetchServices();
        } catch (err) {
            setPageError(
                err.response?.data?.message ||
                "Unable to delete this service."
            );
        }
    };

    const activeCount = services.filter(
        (service) => service.status === "ACTIVE"
    ).length;

    const inactiveCount = services.filter(
        (service) => service.status === "INACTIVE"
    ).length;

    return (
        <div className="space-y-6">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Services
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Manage the services your customers can book.
                    </p>
                </div>

                <button
                    onClick={openCreateModal}
                    disabled={!organizationId}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                >
                    <Plus size={18} />
                    Add Service
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-400">Total Services</p>
                        <BriefcaseBusiness className="text-indigo-400" size={20} />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-white">
                        {services.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">Active Services</p>
                    <p className="mt-3 text-2xl font-bold text-emerald-400">
                        {activeCount}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">Inactive Services</p>
                    <p className="mt-3 text-2xl font-bold text-slate-300">
                        {inactiveCount}
                    </p>
                </div>
            </div>

            {/* Search and filters */}
            <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search services..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-indigo-500"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
                >
                    <option value="">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>

                <button
                    onClick={fetchServices}
                    disabled={loading}
                    title="Refresh services"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-700 px-4 py-2.5 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>
            </div>

            {/* Error */}
            {pageError && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    <span>{pageError}</span>
                    <button
                        onClick={() => setPageError("")}
                        className="font-medium hover:text-red-300"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Service list */}
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                <div className="border-b border-slate-800 px-5 py-4">
                    <h2 className="font-semibold text-white">
                        Your Services
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Services belonging to the selected workspace.
                    </p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16 text-sm text-slate-400">
                        <RefreshCw size={18} className="mr-2 animate-spin" />
                        Loading services...
                    </div>
                ) : services.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <BriefcaseBusiness
                            size={36}
                            className="mx-auto text-slate-600"
                        />
                        <h3 className="mt-4 font-semibold text-white">
                            No services found
                        </h3>
                        <p className="mt-2 text-sm text-slate-400">
                            {search || statusFilter
                                ? "Try changing your search or filters."
                                : "Create your first service to start accepting bookings."}
                        </p>

                        {!search && !statusFilter && (
                            <button
                                onClick={openCreateModal}
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                            >
                                <Plus size={16} />
                                Create your first service
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left">
                                <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Service</th>
                                        <th className="px-5 py-3 font-medium">Duration</th>
                                        <th className="px-5 py-3 font-medium">Price</th>
                                        <th className="px-5 py-3 font-medium">Status</th>
                                        <th className="px-5 py-3 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-800">
                                    {services.map((service) => (
                                        <tr
                                            key={service._id || service.id}
                                            className="transition hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-white">
                                                    {service.name}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {service.category || "Uncategorized"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-300">
                                                <span className="inline-flex items-center gap-2">
                                                    <Clock size={15} className="text-slate-500" />
                                                    {service.durationMinutes} min
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-300">
                                                {formatPrice(service.price, service.currency)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={service.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <ActionButton
                                                        title="Edit service"
                                                        onClick={() => openEditModal(service)}
                                                    >
                                                        <Pencil size={16} />
                                                    </ActionButton>

                                                    <ActionButton
                                                        title={
                                                            service.status === "ACTIVE"
                                                                ? "Deactivate service"
                                                                : "Activate service"
                                                        }
                                                        onClick={() => handleToggleStatus(service)}
                                                    >
                                                        <Power size={16} />
                                                    </ActionButton>

                                                    <ActionButton
                                                        title="Delete service"
                                                        danger
                                                        onClick={() => handleDeleteService(service)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </ActionButton>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="space-y-3 p-4 md:hidden">
                            {services.map((service) => (
                                <div
                                    key={service._id || service.id}
                                    className="rounded-lg border border-slate-800 bg-slate-950 p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold text-white">
                                                {service.name}
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {service.category || "Uncategorized"}
                                            </p>
                                        </div>
                                        <StatusBadge status={service.status} />
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Clock size={15} />
                                            {service.durationMinutes} min
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            {formatPrice(service.price, service.currency)}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3">
                                        <ActionButton
                                            title="Edit service"
                                            onClick={() => openEditModal(service)}
                                        >
                                            <Pencil size={16} />
                                        </ActionButton>

                                        <ActionButton
                                            title="Toggle status"
                                            onClick={() => handleToggleStatus(service)}
                                        >
                                            <Power size={16} />
                                        </ActionButton>

                                        <ActionButton
                                            title="Delete service"
                                            danger
                                            onClick={() => handleDeleteService(service)}
                                        >
                                            <Trash2 size={16} />
                                        </ActionButton>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <ServiceFormModal
                isOpen={modalOpen}
                onClose={closeModal}
                onSubmit={handleSaveService}
                service={selectedService}
                loading={saving}
            />
        </div>
    );
}

function StatusBadge({ status }) {
    const active = status === "ACTIVE";

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${active
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-slate-700/60 text-slate-400"
                }`}
        >
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function ActionButton({ children, onClick, title, danger = false }) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className={`rounded-lg border p-2 transition ${danger
                    ? "border-red-500/20 text-red-400 hover:bg-red-500/10"
                    : "border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
        >
            {children}
        </button>
    );
}
