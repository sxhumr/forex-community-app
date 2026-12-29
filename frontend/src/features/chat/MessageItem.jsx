import { memo, useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import MessageAttachment from "./MessageAttachment";

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

// The server sends no receipt for a delete, so let people try again after this
const DELETE_TIMEOUT_MS = 10_000;

/** @param {{ message: import("./message").ChatMessage }} props */
function MessageItem({ message, isOwn, canDelete, onDelete, onOpenAttachment }) {
  const { id, authorName, text, createdAt, attachment, isMock } = message;
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isDeleting) return;
    const timer = setTimeout(() => setIsDeleting(false), DELETE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [isDeleting]);

  return (
    <li className={`group flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <article
        className={`min-w-0 max-w-[min(90%,42rem)] rounded-2xl border px-3.5 py-2.5 ${
          isOwn ? "border-accent/30 bg-accent/10" : "border-line bg-surface"
        }`}
      >
        <header className="flex items-center gap-x-2 text-sm">
          <span className="min-w-0 truncate font-semibold text-accent">
            {isOwn ? "You" : authorName}
          </span>
          {isMock && (
            <span className="rounded border border-warning/50 px-1.5 text-xs text-warning">Sample</span>
          )}
          <time dateTime={createdAt} className="shrink-0 text-xs text-muted">
            {timeFormat.format(new Date(createdAt))}
          </time>
          {isOwn && (
            <Button
              variant="danger"
              size="none"
              onClick={() => {
                setIsDeleting(true);
                onDelete(id);
              }}
              disabled={!canDelete}
              isBusy={isDeleting}
              busyLabel="Deleting"
              aria-label="Delete message"
              title="Delete message"
              className="-my-1 -mr-1 ml-auto h-8 w-8 focus-visible:!opacity-100 group-hover:!opacity-100 aria-busy:!opacity-100 [@media(hover:hover)]:opacity-0"
            >
              <Icon name="trash" className="h-4 w-4" />
            </Button>
          )}
        </header>
        {text && <p className="concealable mt-0.5 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{text}</p>}
        {attachment && <MessageAttachment attachment={attachment} onOpen={onOpenAttachment} />}
      </article>
    </li>
  );
}

export default memo(MessageItem);
