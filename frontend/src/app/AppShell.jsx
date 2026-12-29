import { Suspense } from "react";
import { NavLink, Outlet } from "react-router-dom";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import StateMessage from "../components/ui/StateMessage";
import { useAccess } from "../features/access/access";
import { useSession } from "../features/auth/session";
import ThemeToggle from "./theme/ThemeToggle";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "chart" },
  { to: "/home", label: "Chat", icon: "chat" },
  { to: "/library", label: "Library", icon: "library" },
];
const ADMIN_NAV_ITEMS = [...NAV_ITEMS, { to: "/members", label: "Members", icon: "members" }];

const navLinkClass = ({ isActive }) =>
  `flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-xs font-medium md:min-h-14 md:flex-none ${
    isActive ? "bg-raised text-fg" : "text-muted hover:text-fg"
  }`;

/**
 * Layout for every page behind login. Navigation is a bottom bar on phones and
 * a side rail from `md` up. Pages scroll inside <main>, never the document.
 */
export default function AppShell() {
  const { session, signOut } = useSession();
  const { isAdmin } = useAccess();

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <a
        href="#main"
        className="sr-only z-20 rounded-lg bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:absolute focus:left-2 focus:top-2"
      >
        Skip to content
      </a>

      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 sm:px-4">
        <span className="mr-auto whitespace-nowrap font-mono text-sm font-semibold tracking-widest text-accent">
          CR MATRIX
        </span>
        <span className="hidden max-w-48 truncate text-sm text-muted sm:block">
          {session.username}
        </span>
        <ThemeToggle />
        <Button variant="ghost" size="icon" onClick={signOut} aria-label="Log out" title="Log out">
          <Icon name="logout" />
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav
          aria-label="Main"
          className="flex h-[var(--nav-height)] shrink-0 gap-1 border-t border-line bg-surface p-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] md:h-auto md:w-24 md:flex-col md:border-r md:border-t-0"
        >
          {(isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS).map(({ to, label, icon }) => (
            <NavLink key={to} to={to} className={navLinkClass}>
              <Icon name={icon} />
              {label}
            </NavLink>
          ))}
        </nav>

        <main id="main" tabIndex={-1} className="above-keyboard flex min-h-0 min-w-0 flex-1 flex-col outline-none">
          <Suspense fallback={<StateMessage title="Loading…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
