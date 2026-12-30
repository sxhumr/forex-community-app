import { lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RequireAdmin from "../features/access/RequireAdmin";
import LoginTransition from "../features/auth/LoginTransition";
import DashboardPage from "../features/market/DashboardPage";
import SettingsPage from "../features/settings/SettingsPage";
import AppShell from "./AppShell";
import { ChatPage, LibraryPage, MembersPage } from "./pages";
import PublicPages from "./PublicPages";
import RequireAuth from "./RequireAuth";
import ThemeProvider from "./theme/ThemeProvider";

const RegisterPage = lazy(() => import("../features/auth/RegisterPage"));
const VerifyPage = lazy(() => import("../features/auth/VerifyPage"));
const LoginPage = lazy(() => import("../features/auth/LoginPage"));

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LoginTransition>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route element={<PublicPages />}>
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify" element={<VerifyPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Route>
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
        </LoginTransition>
      </BrowserRouter>
    </ThemeProvider>
  );
}
