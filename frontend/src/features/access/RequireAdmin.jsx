import { Navigate, Outlet } from "react-router-dom";
import StateMessage from "../../components/ui/StateMessage";
import { useAccess } from "./access";

/** Hides admin pages from everyone else. The API enforces it. */
export default function RequireAdmin() {
  const { status, isAdmin } = useAccess();
  if (status === "loading") return <StateMessage title="Loading…" />;
  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
