import { useEffect, useLayoutEffect, useRef } from "react";
import Button from "../../components/ui/Button";
import { SkeletonLayer } from "../../components/ui/Skeleton";
import StateMessage from "../../components/ui/StateMessage";
import { MessagesSkeleton } from "./ChatSkeleton";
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
    <div className="relative h-full">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        tabIndex={0}
        role="log"
        aria-label="Messages"
        aria-busy={loadStatus === "loading"}
        className="h-full overflow-y-auto overscroll-contain px-3 py-4 -outline-offset-2 sm:px-5"
      >
        {messages.length > 0 && (
          <ol className="arrive mx-auto max-w-4xl space-y-3">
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
          <StateMessage title="No messages yet">Messages in this channel will appear here.</StateMessage>
        )}
      </div>
      <SkeletonLayer
        isLoading={loadStatus === "loading" && messages.length === 0}
        label="messages"
        className="absolute inset-0 overflow-hidden"
      >
        <MessagesSkeleton />
      </SkeletonLayer>
    </div>
  );
}
