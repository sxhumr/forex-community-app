import { Navigate, Outlet } from "react-router-dom";
import { SkeletonLayer } from "../../components/ui/Skeleton";
import MembersSkeleton from "../members/MembersSkeleton";
import { useAccess } from "./access";
import AccessCheckFailed from "./AccessCheckFailed";

/** Hides admin pages from everyone else. The API enforces it. */
export default function RequireAdmin() {
  const { status, isAdmin } = useAccess();
  if (status === "loading") {
    return (
      <SkeletonLayer isLoading label="members" className="min-h-0 flex-1 overflow-hidden">
        <MembersSkeleton />
      </SkeletonLayer>
    );
  }
  if (status === "error") return <AccessCheckFailed />;
  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
