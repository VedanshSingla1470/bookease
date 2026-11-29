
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

import OnboardingPage from "./pages/dashboard/OnboardingPage";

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

            <Route path="/dashboard" element={<DashboardRoutes />}>
              <Route index element={<DashboardHome />} />

              <Route
                path="bookings"
                element={<ComingSoon title="Bookings" />}
              />

              <Route
                path="services"
                element={<ComingSoon title="Services" />}
              />

              <Route
                path="staff"
                element={<ComingSoon title="Staff Management" />}
              />

              <Route
                path="availability"
                element={<ComingSoon title="Availability" />}
              />

              <Route
                path="reviews"
                element={<ComingSoon title="Reviews" />}
              />

              <Route
                path="analytics"
                element={<ComingSoon title="Analytics" />}
              />

              <Route
                path="settings"
                element={<ComingSoon title="Settings" />}
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
