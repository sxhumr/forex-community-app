import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";

export default function ConversationHeader({ name, note }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line bg-surface px-2 md:px-5">
      <Link
        to="/home"
        aria-label="Back to channels"
        className="pressable grid h-11 w-11 place-items-center rounded-control text-muted hover:text-fg md:hidden"
      >
        <Icon name="back" />
      </Link>
      <div className="min-w-0">
        <h2 id="channel-name" className={`truncate text-lg font-bold ${note ? "leading-tight" : ""}`}>
          {name}
        </h2>
        {note && <p className="truncate text-sm leading-tight text-muted">{note}</p>}
      </div>
    </header>
  );
}
