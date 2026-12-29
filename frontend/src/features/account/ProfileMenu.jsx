import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";
import { useSession } from "../auth/session";
import Avatar from "./Avatar";

const itemClass =
  "pressable flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left font-medium hover:bg-raised focus-visible:-outline-offset-2";

/** Where each key moves from item `index` of `count`. */
const MOVES = {
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (index, count) => count - 1,
};

/** Avatar button in the header, with the account menu that opens from it. */
export default function ProfileMenu() {
  const { session, signOut } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();

  const items = () => [...menuRef.current.querySelectorAll('[role="menuitem"]')];

  const close = ({ returnFocus }) => {
    setIsOpen(false);
    if (returnFocus) buttonRef.current.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    menuRef.current.querySelector('[role="menuitem"]').focus();
    const onPointerDown = (event) => {
      if (!rootRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  const handleMenuKey = (event) => {
    if (event.key === "Escape") return close({ returnFocus: true });
    if (event.key === "Tab") return close({ returnFocus: false });
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    const all = items();
    all[move(all.indexOf(document.activeElement), all.length)].focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Account menu for ${session.username}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          setIsOpen(true);
        }}
        className="pressable flex min-h-11 items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-raised aria-expanded:bg-raised"
      >
        <Avatar name={session.username} />
        <span className="hidden max-w-40 truncate text-sm font-semibold sm:block">
          {session.username}
        </span>
        <Icon
          name="expand"
          className={`h-4 w-4 text-muted transition-transform duration-base ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Stays mounted so closing can animate. `inert` keeps it out of reach. */}
      <div
        inert={!isOpen}
        className={`absolute right-0 top-full z-20 mt-2 w-72 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-card border border-line bg-surface p-2 shadow-pop transition duration-fast ${
          isOpen ? "" : "invisible scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 px-3 py-2">
          <Avatar name={session.username} className="h-11 w-11 text-base" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{session.username}</p>
            {session.email ? (
              <p className="truncate text-sm text-muted">{session.email}</p>
            ) : (
              <p className="text-sm text-muted">Email shows after your next login</p>
            )}
          </div>
        </div>
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          onKeyDown={handleMenuKey}
          className="mt-1 border-t border-line pt-2"
        >
          <Link
            to="/settings"
            role="menuitem"
            tabIndex={-1}
            onClick={() => close({ returnFocus: true })}
            className={itemClass}
          >
            <Icon name="settings" className="h-5 w-5 text-muted" />
            Settings
          </Link>
          <button type="button" role="menuitem" tabIndex={-1} onClick={signOut} className={itemClass}>
            <Icon name="logout" className="h-5 w-5 text-muted" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
