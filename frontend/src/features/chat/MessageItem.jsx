import { memo } from "react";
import Icon from "../../components/ui/Icon";
import MessageAttachment from "./MessageAttachment";

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

/** @param {{ message: import("./message").ChatMessage }} props */
function MessageItem({ message, isOwn, canDelete, onDelete, onOpenAttachment }) {
  const { id, authorName, text, createdAt, attachment, isMock } = message;

  return (
    <li className={`group flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <article
        className={`min-w-0 max-w-[min(90%,42rem)] rounded-xl border px-3 py-2 ${
          isOwn ? "border-accent/30 bg-accent/10" : "border-line bg-surface"
        }`}
      >
        <header className="flex items-center gap-x-2 text-sm">
          <span className="min-w-0 truncate font-medium text-accent">
            {isOwn ? "You" : authorName}
          </span>
          {isMock && (
            <span className="rounded border border-warning/50 px-1.5 text-xs text-warning">Sample</span>
          )}
          <time dateTime={createdAt} className="shrink-0 text-xs text-muted">
            {timeFormat.format(new Date(createdAt))}
          </time>
          {isOwn && (
            <button
              type="button"
              onClick={() => onDelete(id)}
              disabled={!canDelete}
              aria-label="Delete message"
              title="Delete message"
              className="-my-1 -mr-1 ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-md text-danger hover:bg-danger/10 focus-visible:opacity-100 disabled:cursor-not-allowed group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
            >
              <Icon name="trash" className="h-4 w-4" />
            </button>
          )}
        </header>
        {text && <p className="concealable whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</p>}
        {attachment && <MessageAttachment attachment={attachment} onOpen={onOpenAttachment} />}
      </article>
    </li>
  );
}

export default memo(MessageItem);
