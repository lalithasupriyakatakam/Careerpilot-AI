import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../hooks/useAppSelector";

export default function ProtectedRoute({ adminOnly = false }: { adminOnly?: boolean }) {
  const { user, accessToken } = useAppSelector((s) => s.auth);

  if (!accessToken || !user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
