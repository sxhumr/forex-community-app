import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import StateMessage from "../components/ui/StateMessage";
import AppShell from "./AppShell";
import RequireAdmin from "../features/access/RequireAdmin";
import RequireAuth from "./RequireAuth";
import ThemeProvider from "./theme/ThemeProvider";

const DashboardPage = lazy(() => import("../features/market/DashboardPage"));
const RegisterPage = lazy(() => import("../features/auth/RegisterPage"));
const VerifyPage = lazy(() => import("../features/auth/VerifyPage"));
const LoginPage = lazy(() => import("../features/auth/LoginPage"));
const ChatPage = lazy(() => import("../features/chat/ChatPage"));
const MembersPage = lazy(() => import("../features/members/MembersPage"));
const LibraryPage = lazy(() => import("../features/content/LibraryPage"));

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<StateMessage title="Loading…" />}>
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
                <Route element={<RequireAdmin />}>
                  <Route path="/members" element={<MembersPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
