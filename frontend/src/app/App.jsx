import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Spinner from "../components/ui/Spinner";
import RequireAdmin from "../features/access/RequireAdmin";
import LoginTransition from "../features/auth/LoginTransition";
import DashboardPage from "../features/market/DashboardPage";
import SettingsPage from "../features/settings/SettingsPage";
import AppShell from "./AppShell";
import { ChatPage, LibraryPage, MembersPage } from "./pages";
import RequireAuth from "./RequireAuth";
import ThemeProvider from "./theme/ThemeProvider";

const RegisterPage = lazy(() => import("../features/auth/RegisterPage"));
const VerifyPage = lazy(() => import("../features/auth/VerifyPage"));
const LoginPage = lazy(() => import("../features/auth/LoginPage"));

const pageSpinner = (
  <div className="grid min-h-dvh place-items-center text-accent">
    <Spinner label="Loading page" className="h-7 w-7" />
  </div>
);

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LoginTransition>
          <Suspense fallback={pageSpinner}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify" element={<VerifyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireAuth />}>
                <Route element={<AppShell />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/home" element={<ChatPage />} />
                  <Route path="/library" element={<LibraryPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route element={<RequireAdmin />}>
                    <Route path="/members" element={<MembersPage />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </LoginTransition>
      </BrowserRouter>
    </ThemeProvider>
  );
}
