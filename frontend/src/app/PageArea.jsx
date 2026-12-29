import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SkeletonLayer } from "../components/ui/Skeleton";
import PageErrorBoundary from "./PageErrorBoundary";
import { PAGE_SKELETONS } from "./pages";

/**
 * The current page. It animates in when the path changes. The channel, market
 * and settings section live in the query string, so changing those doesn't
 * rebuild the page or drop the chat connection.
 */
export default function PageArea() {
  const { pathname } = useLocation();
  const PageSkeleton = PAGE_SKELETONS[pathname];

  return (
    <div key={pathname} className="page-enter flex min-h-0 min-w-0 flex-1 flex-col">
      <PageErrorBoundary>
        <Suspense
          fallback={
            PageSkeleton && (
              <SkeletonLayer isLoading label="page" className="min-h-0 flex-1 overflow-hidden">
                <PageSkeleton />
              </SkeletonLayer>
            )
          }
        >
          <Outlet />
        </Suspense>
      </PageErrorBoundary>
    </div>
  );
}
