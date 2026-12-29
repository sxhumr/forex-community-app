import { Link } from "react-router-dom";
import GlideHighlight from "../../components/ui/GlideHighlight";
import Icon from "../../components/ui/Icon";
import { useAccess } from "../access/access";
import { CHANNELS } from "./channels";

const GROUPS = [
  { name: "Community", channels: CHANNELS.filter((channel) => !channel.isPaid) },
  { name: "Paid members", channels: CHANNELS.filter((channel) => channel.isPaid) },
];

export default function ChannelList({ activeId, className = "" }) {
  const { status, hasPaidAccess } = useAccess();
  const showLocks = status !== "loading" && !hasPaidAccess;

  return (
    <nav
      aria-label="Channels"
      className={`min-h-0 overflow-y-auto border-line bg-surface p-3 md:border-r ${className}`}
    >
      <div className="relative space-y-5">
        {/* On phones the list is only shown when no channel is open */}
        <GlideHighlight activeKey={activeId} className="hidden bg-raised md:block" />
        {GROUPS.map((group) => (
          <section key={group.name} aria-label={group.name}>
            <h2 className="px-3 pb-1.5 pt-1 text-sm font-semibold text-muted">{group.name}</h2>
            <ul className="space-y-0.5">
              {group.channels.map(({ id, name }) => (
                <li key={id}>
                  <Link
                    to={`/home?channel=${id}`}
                    aria-current={id === activeId ? "page" : undefined}
                    className={`pressable relative flex min-h-12 items-center gap-2 rounded-control px-3 py-2 font-medium hover:text-fg md:min-h-11 ${
                      id === activeId ? "md:font-semibold" : "md:text-muted"
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate">{name}</span>
                    {showLocks && group.channels[0].isPaid && (
                      <>
                        <Icon name="lock" className="h-4 w-4 text-muted" />
                        <span className="sr-only">(members only)</span>
                      </>
                    )}
                    <Icon name="next" className="h-4 w-4 text-muted md:hidden" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
