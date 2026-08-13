import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { MotionConfig } from "motion/react";
import { AuthProvider } from "@/features/auth/AuthContext";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { RequireAdminRoute } from "@/features/admin/components/RequireAdminRoute";
import { LoadingState } from "@/components/ui/StateViews";
import { HomePage } from "@/pages/HomePage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { ProjectDetailPage } from "@/pages/ProjectDetailPage";
import { ContactPage } from "@/pages/ContactPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

/**
 * Le back-office et l'écran de connexion ne concernent que l'équipe PRIBA : les
 * charger dans le bundle initial alourdirait chaque visite du site vitrine, au
 * détriment du LCP et de l'INP mesurés par Google.
 */
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const AdminLayout = lazy(() =>
  import("@/features/admin/components/AdminLayout").then((m) => ({
    default: m.AdminLayout,
  })),
);
const AdminDashboardPage = lazy(() =>
  import("@/pages/admin/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminHomepageEditorPage = lazy(() =>
  import("@/pages/admin/AdminHomepageEditorPage").then((m) => ({
    default: m.AdminHomepageEditorPage,
  })),
);
const AdminProjectEditorPage = lazy(() =>
  import("@/pages/admin/AdminProjectEditorPage").then((m) => ({
    default: m.AdminProjectEditorPage,
  })),
);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<LoadingState label="Chargement…" />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<HomePage />} />
                <Route path="projets" element={<ProjectsPage />} />
                <Route path="projets/:slug" element={<ProjectDetailPage />} />
                <Route path="contact" element={<ContactPage />} />
              </Route>

              <Route path="login" element={<LoginPage />} />

              <Route element={<RequireAdminRoute />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route
                    path="accueil"
                    element={<AdminHomepageEditorPage />}
                  />
                  <Route
                    path="projets/:projectId"
                    element={<AdminProjectEditorPage />}
                  />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
