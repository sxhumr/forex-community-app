import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Spinner from "../components/ui/Spinner";
import PageErrorBoundary from "./PageErrorBoundary";

/** Login, register and verify. Each is downloaded when it is first opened. */
export default function PublicPages() {
  const { pathname } = useLocation();

  return (
    <PageErrorBoundary key={pathname} className="grid min-h-dvh place-items-center">
      <Suspense
        fallback={
          <div className="grid min-h-dvh place-items-center text-accent">
            <Spinner label="Loading page" className="h-7 w-7" />
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </PageErrorBoundary>
  );
}
