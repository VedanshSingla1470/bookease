
import { useState } from "react";
import { Outlet, Navigate } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import LoadingSpinner from "../components/common/LoadingSpinner";

import { useOrganization } from "../context/OrganizationContext";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    organizations,
    loading,
    error,
  } = useOrganization();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <LoadingSpinner label="Loading your workspace..." />
      </div>
    );
  }

  if (organizations.length === 0 && !error) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        {error && (
          <div className="mx-4 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300 sm:mx-6 lg:mx-8">
            {error}
          </div>
        )}

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
