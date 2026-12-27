import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedAdminRoute } from "@/routes/ProtectedAdminRoute";
import { Skeleton } from "@/components/ui/skeleton";

const HomePage = lazy(() =>
  import("@/pages/public/HomePage").then((m) => ({ default: m.HomePage }))
);
const NotFoundPage = lazy(() =>
  import("@/pages/public/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

const AdminLoginPage = lazy(() =>
  import("@/pages/admin/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import("@/pages/admin/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminLinksPage = lazy(() =>
  import("@/pages/admin/AdminLinksPage").then((m) => ({
    default: m.AdminLinksPage,
  }))
);
const AdminProfileSettingsPage = lazy(() =>
  import("@/pages/admin/AdminProfileSettingsPage").then((m) => ({
    default: m.AdminProfileSettingsPage,
  }))
);
const AdminSocialLinksPage = lazy(() =>
  import("@/pages/admin/AdminSocialLinksPage").then((m) => ({
    default: m.AdminSocialLinksPage,
  }))
);
const AdminAppearanceSettingsPage = lazy(() =>
  import("@/pages/admin/AdminAppearanceSettingsPage").then((m) => ({
    default: m.AdminAppearanceSettingsPage,
  }))
);
const AdminAccountSettingsPage = lazy(() =>
  import("@/pages/admin/AdminAccountSettingsPage").then((m) => ({
    default: m.AdminAccountSettingsPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6">
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Single Dynamic Public Landing Page */}
        <Route path="/" element={<HomePage />} />

        {/* Admin Auth & Dashboard Routes */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/links" element={<AdminLinksPage />} />
          <Route path="/admin/profile" element={<AdminProfileSettingsPage />} />
          <Route path="/admin/social-links" element={<AdminSocialLinksPage />} />
          <Route path="/admin/appearance" element={<AdminAppearanceSettingsPage />} />
          <Route path="/admin/account" element={<AdminAccountSettingsPage />} />
        </Route>

        {/* Branded 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
