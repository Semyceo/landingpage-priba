import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/features/auth/AuthContext";
import { LoadingState } from "@/components/ui/StateViews";

export function RequireAdminRoute() {
  const { session, isStaff, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Vérification de la session…" />;
  }

  if (!session || !isStaff) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
