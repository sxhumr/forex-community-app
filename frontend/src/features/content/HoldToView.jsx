import { useState, useSyncExternalStore } from "react";

const touchScreen = window.matchMedia("(hover: none) and (pointer: coarse)");

function subscribe(onChange) {
  touchScreen.addEventListener("change", onChange);
  return () => touchScreen.removeEventListener("change", onChange);
}

const isHoldKey = (event) => event.key === " " || event.key === "Enter";

/**
 * On touch screens, blurs every `.concealable` element inside it until a finger
 * is held down. Computers can blank content on a capture key, so it does
 * nothing there. It makes phone screenshots awkward, and can't prevent them.
 * Screen readers can still read the content.
 */
export default function HoldToView({ children }) {
  const isTouchScreen = useSyncExternalStore(subscribe, () => touchScreen.matches);
  const [held, setHeld] = useState(false);

  // Touch events, because scrolling cancels pointer events but not touches
  const trackTouches = (event) => setHeld(event.touches.length > 0);

  return (
    <div
      data-concealed={(isTouchScreen && !held) || undefined}
      onTouchStart={trackTouches}
      onTouchEnd={trackTouches}
      onTouchCancel={trackTouches}
      className="hold-to-view flex h-full min-h-0 flex-col"
    >
      <div className="min-h-0 flex-1">{children}</div>
      {isTouchScreen && (
        <button
          type="button"
          onKeyDown={(event) => {
            if (!isHoldKey(event)) return;
            event.preventDefault();
            setHeld(true);
          }}
          onKeyUp={(event) => isHoldKey(event) && setHeld(false)}
          onBlur={() => setHeld(false)}
          className="min-h-11 shrink-0 border-t border-line bg-surface px-4 text-sm font-medium text-muted -outline-offset-2"
        >
          Hold anywhere to view
        </button>
      )}
    </div>
  );
}
