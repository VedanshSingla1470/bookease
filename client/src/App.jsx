
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { OrganizationProvider } from "./context/OrganizationContext";

import ProtectedRoute from "./components/common/ProtectedRoute";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import DashboardHome from "./pages/dashboard/DashboardHome";
import ComingSoon from "./pages/dashboard/ComingSoon";
import ServicesPage from "./pages/dashboard/ServicesPage";
import BookingsPage from "./pages/dashboard/BookingsPage";
import OnboardingPage from "./pages/dashboard/OnboardingPage";
import StaffPage from "./pages/dashboard/StaffPage";
import AvailabilityPage from "./pages/dashboard/AvailabilityPage";
import ReviewsPage from "./pages/dashboard/ReviewsPage";
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";

import PublicBookingPage from "./pages/public/PublicBookingPage";
import CustomerBookingsPage from "./pages/public/CustomerBookingsPage";

import PlatformAdminRoute from "./components/common/PlatformAdminRoute";
import PlatformAdminLayout from "./layouts/PlatformAdminLayout";

import PlatformAdminDashboard from "./pages/admin/PlatformAdminDashboard";
import PlatformOrganizationsPage from "./pages/admin/PlatformOrganizationsPage";
import PlatformUsersPage from "./pages/admin/PlatformUsersPage";


function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
      <div className="max-w-xl text-center">
        <h1 className="text-5xl font-bold">
          Book<span className="text-indigo-400">Ease</span>
        </h1>

        <p className="mt-4 text-slate-400">
          Appointment management, made simple.
        </p>

        <div className="mt-8 flex justify-center gap-4">
          <a
            href="/login"
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold hover:bg-indigo-500"
          >
            Sign in
          </a>

          <a
            href="/register"
            className="rounded-lg border border-slate-700 px-6 py-3 font-semibold hover:bg-slate-900"
          >
            Get started
          </a>
        </div>
      </div>
    </div>
  );
}

function OnboardingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold">Welcome to BookEase</h1>
        <p className="mt-3 text-slate-400">
          You don't belong to an organization yet. We'll set up
          your business workspace in the organization onboarding layer.
        </p>
      </div>
    </div>
  );
}

function DashboardRoutes() {
  return (
    <OrganizationProvider>
      <DashboardLayout />
    </OrganizationProvider>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route element={<PlatformAdminRoute />}>
            <Route path="/admin" element={<PlatformAdminLayout />}>
              <Route index element={<PlatformAdminDashboard />} />
              <Route
                path="organizations"
                element={<PlatformOrganizationsPage />}
              />
              <Route path="users" element={<PlatformUsersPage />} />
            </Route>
          </Route>

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>


          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/onboarding"
              element={<OnboardingPage />}
            />
            <Route
              path="/my-bookings"
              element={<CustomerBookingsPage />}
            />
            <Route path="/book/:slug" element={<PublicBookingPage />} />

            <Route path="/dashboard" element={<DashboardRoutes />}>
              <Route index element={<DashboardHome />} />

              <Route path="bookings" element={<BookingsPage />} />

              <Route path="services" element={<ServicesPage />} />

              <Route path="staff" element={<StaffPage />} />

              <Route path="availability" element={<AvailabilityPage />} />

              <Route path="reviews" element={<ReviewsPage />} />

              <Route path="analytics" element={<AnalyticsPage />} />

              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
