import { useEffect, useLayoutEffect, useRef } from "react";
import Button from "../../components/ui/Button";
import StateMessage from "../../components/ui/StateMessage";
import MessageItem from "./MessageItem";

const NEAR_BOTTOM = 120;

/** Mount with a `key` per room so each room opens at its newest message. */
export default function MessageList({
  messages,
  loadStatus,
  userId,
  canDelete,
  onDelete,
  onRetry,
  onOpenAttachment,
}) {
  const scrollRef = useRef(null);
  const followRef = useRef(true);
  const lastMessage = messages.at(-1);

  // Follow new messages, unless the reader has scrolled up to older ones
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (followRef.current || lastMessage?.authorId === userId) {
      element.scrollTop = element.scrollHeight;
    }
  }, [lastMessage, userId]);

  // Keep the newest message in view while the keyboard opens and closes
  useEffect(() => {
    const element = scrollRef.current;
    const observer = new ResizeObserver(() => {
      if (followRef.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleScroll = ({ currentTarget: el }) => {
    followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
  };

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      tabIndex={0}
      role="log"
      aria-label="Messages"
      aria-busy={loadStatus === "loading"}
      className="h-full overflow-y-auto overscroll-contain px-3 py-4 -outline-offset-2 sm:px-4"
    >
      {messages.length > 0 && (
        <ol className="mx-auto max-w-5xl space-y-3">
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              isOwn={message.authorId === userId}
              canDelete={canDelete || message.isMock}
              onDelete={onDelete}
              onOpenAttachment={onOpenAttachment}
            />
          ))}
        </ol>
      )}

      {loadStatus === "loading" && messages.length === 0 && <StateMessage title="Loading messages…" />}

      {loadStatus === "error" && (
        <StateMessage
          tone="error"
          title="Couldn't load messages"
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        >
          Check your connection and try again.
        </StateMessage>
      )}

      {loadStatus === "ready" && messages.length === 0 && (
        <StateMessage title="No messages yet">Send the first one below.</StateMessage>
      )}
    </div>
  );
}
