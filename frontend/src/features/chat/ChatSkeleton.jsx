import { Skeleton } from "../../components/ui/Skeleton";
import ChatLayout from "./ChatLayout";
import ConversationHeader from "./ConversationHeader";

const MESSAGES = [
  { width: "w-3/5", height: "h-16" },
  { width: "w-2/5", height: "h-16" },
  { width: "w-1/2", height: "h-24", isOwn: true },
  { width: "w-3/5", height: "h-16" },
  { width: "w-1/3", height: "h-16", isOwn: true },
];

export const MessagesSkeleton = () => (
  <div className="mx-auto max-w-4xl space-y-3 px-3 py-4 sm:px-5">
    {MESSAGES.map(({ width, height, isOwn }, index) => (
      <Skeleton
        key={index}
        className={`max-w-[42rem] !rounded-card ${width} ${height} ${isOwn ? "ml-auto" : ""}`}
      />
    ))}
  </div>
);

export function ConversationSkeleton({ channel, className = "" }) {
  return (
    <section className={`min-h-0 min-w-0 flex-col ${className}`}>
      <ConversationHeader name={channel.name} note={channel.note} />
      <div className="min-h-0 flex-1 overflow-hidden">
        <MessagesSkeleton />
      </div>
      <div className="shrink-0 border-t border-line bg-surface p-2 sm:p-3">
        <Skeleton className="mx-auto h-11 max-w-4xl !rounded-control" />
      </div>
    </section>
  );
}

export default function ChatSkeleton() {
  return (
    <ChatLayout>
      {(channel, className) => <ConversationSkeleton channel={channel} className={className} />}
    </ChatLayout>
  );
}
