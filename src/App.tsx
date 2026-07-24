import { BrowserRouter, Route, Routes } from "react-router";
import { MotionConfig } from "motion/react";
import { AuthProvider } from "@/features/auth/AuthContext";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { RequireAdminRoute } from "@/features/admin/components/RequireAdminRoute";
import { HomePage } from "@/pages/HomePage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { ProjectDetailPage } from "@/pages/ProjectDetailPage";
import { ContactPage } from "@/pages/ContactPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminProjectEditorPage } from "@/pages/admin/AdminProjectEditorPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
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
                <Route path="projets/:projectId" element={<AdminProjectEditorPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
