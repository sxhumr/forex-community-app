import { useMemo, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import AccessProvider from "../features/access/AccessProvider";
import { SessionContext, clearSession, readSession } from "../features/auth/session";

/** Guards the routes behind login and provides the session to them. */
export default function RequireAuth() {
  const navigate = useNavigate();
  const [session] = useState(readSession);

  const value = useMemo(
    () => ({
      session,
      signOut() {
        clearSession();
        navigate("/login", { replace: true });
      },
    }),
    [session, navigate]
  );

  if (!session) return <Navigate to="/login" replace />;

  return (
    <SessionContext.Provider value={value}>
      <AccessProvider>
        <Outlet />
      </AccessProvider>
    </SessionContext.Provider>
  );
}
