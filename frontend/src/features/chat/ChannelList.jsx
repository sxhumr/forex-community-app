import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";
import { useAccess } from "../access/access";
import { CHANNELS } from "./channels";

export default function ChannelList({ activeId, className = "" }) {
  const { hasPaidAccess } = useAccess();

  return (
    <nav
      aria-label="Channels"
      className={`min-h-0 overflow-y-auto border-line bg-surface p-3 md:border-r ${className}`}
    >
      <h2 className="px-3 pb-2 pt-1 font-semibold">Channels</h2>
      <ul className="space-y-1">
        {CHANNELS.map(({ id, name, isPaid }) => (
          <li key={id}>
            <Link
              to={`/home?channel=${id}`}
              aria-current={id === activeId ? "page" : undefined}
              className={`flex min-h-12 items-center gap-2 rounded-lg px-3 py-2 hover:bg-raised md:min-h-10 ${
                id === activeId ? "md:bg-raised md:font-medium" : "md:text-muted"
              }`}
            >
              <span className="min-w-0 flex-1 truncate">{name}</span>
              {isPaid && !hasPaidAccess && (
                <>
                  <Icon name="lock" className="h-4 w-4 text-muted" />
                  <span className="sr-only">(members only)</span>
                </>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
