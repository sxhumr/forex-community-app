import { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import GlideHighlight from "../components/ui/GlideHighlight";
import Icon from "../components/ui/Icon";
import { useAccess } from "../features/access/access";
import ProfileMenu from "../features/account/ProfileMenu";
import PageArea from "./PageArea";
import { preloadPages } from "./pages";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "chart" },
  { to: "/home", label: "Chat", icon: "chat" },
  { to: "/library", label: "Library", icon: "library" },
];
const ADMIN_NAV_ITEMS = [...NAV_ITEMS, { to: "/members", label: "Members", icon: "members" }];

const PRELOAD_AFTER_MS = 1500;

const navLinkClass = ({ isActive }) =>
  `pressable relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-control px-1 py-1.5 text-xs font-semibold md:min-h-16 md:flex-none ${
    isActive ? "text-accent" : "text-muted hover:text-fg"
  }`;

/**
 * Layout for every page behind login. Navigation is a bottom bar on phones and
 * a side rail from `md` up. Pages scroll inside <main>, never the document.
 */
export default function AppShell() {
  const { isAdmin } = useAccess();
  const { pathname } = useLocation();
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS;

  // Waits until the first page has had the network to itself
  useEffect(() => {
    const timer = setTimeout(preloadPages, PRELOAD_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <a
        href="#main"
        className="sr-only z-20 rounded-control bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:absolute focus:left-2 focus:top-2"
      >
        Skip to content
      </a>

      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface pl-4 pr-2 sm:pr-3 md:pl-5">
        <span className="whitespace-nowrap font-mono text-sm font-bold tracking-[0.2em] text-accent">
          CR MATRIX
        </span>
        <ProfileMenu />
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav
          aria-label="Main"
          className="h-[var(--nav-height)] shrink-0 border-t border-line bg-surface p-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] md:h-auto md:w-24 md:border-r md:border-t-0 md:p-2"
        >
          <div className="relative flex gap-1 md:flex-col">
            <GlideHighlight activeKey={`${pathname}:${navItems.length}`} className="bg-accent/10" />
            {navItems.map(({ to, label, icon }) => (
              <NavLink key={to} to={to} className={navLinkClass}>
                <Icon name={icon} className="h-6 w-6 md:h-5 md:w-5" />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>

        <main id="main" tabIndex={-1} className="above-keyboard flex min-h-0 min-w-0 flex-1 flex-col outline-none">
          <PageArea />
        </main>
      </div>
    </div>
  );
}
