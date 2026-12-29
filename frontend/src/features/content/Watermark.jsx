import { useEffect, useId, useState } from "react";
import { useSession } from "../auth/session";
import { watermarkText } from "./watermark";

const REFRESH_MS = 60_000;

/** Repeats the viewer's name, ID and the current time across its container. */
export default function Watermark() {
  const { session } = useSession();
  const patternId = useId();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  const text = watermarkText(session, now);
  const width = text.length * 7 + 60;

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full text-fg/10">
      <defs>
        <pattern
          id={patternId}
          width={width}
          height="110"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-24)"
        >
          <text x="0" y="40" fontSize="12" fill="currentColor">
            {text}
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
