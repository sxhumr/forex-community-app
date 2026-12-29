import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";
import Handoff, { Skeleton } from "../../components/ui/Skeleton";
import { fetchMessages } from "./chatApi";
import { DEFAULT_CHANNEL } from "./channels";

const COUNT = 4;
const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

const RowsSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: COUNT }, (_, index) => (
      <div key={index} className="h-11 space-y-2 pt-1">
        <Skeleton className="h-3.5 w-40" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    ))}
  </div>
);

/** The newest messages from the default channel, for the dashboard. */
export default function RecentMessages() {
  const [state, setState] = useState({ status: "loading", messages: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(DEFAULT_CHANNEL.id, controller.signal)
      .then((messages) =>
        setState({ status: "ready", messages: messages.slice(-COUNT).reverse() })
      )
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error", messages: [] });
      });
    return () => controller.abort();
  }, []);

  const { status, messages } = state;

  return (
    <Card aria-labelledby="recent-title" className="p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-title" className="text-lg font-bold">
          Latest in {DEFAULT_CHANNEL.name}
        </h2>
        <Link
          to={`/home?channel=${DEFAULT_CHANNEL.id}`}
          className="-my-2 inline-flex min-h-11 items-center font-semibold text-accent underline-offset-4 hover:underline"
        >
          Open chat
        </Link>
      </div>

      {/* Tall enough for every row, so the card never changes height */}
      <Handoff
        isLoading={status === "loading"}
        label="messages"
        skeleton={<RowsSkeleton />}
        className="mt-3 min-h-[13.25rem]"
      >
      {status === "error" && (
        <p role="alert" className="text-danger">
          Couldn&apos;t load messages.
        </p>
      )}
      {status === "ready" && messages.length === 0 && (
        <p className="text-muted">No messages yet. Start the conversation in chat.</p>
      )}
      {messages.length > 0 && (
        <ul className="space-y-3">
          {messages.map(({ id, authorName, text, createdAt, attachment }) => (
            <li key={id} className="min-w-0">
              <p className="flex items-baseline gap-2 text-sm">
                <span className="truncate font-semibold">{authorName}</span>
                <time dateTime={createdAt} className="shrink-0 text-muted">
                  {timeFormat.format(new Date(createdAt))}
                </time>
              </p>
              <p className="truncate">{text || attachment?.name}</p>
            </li>
          ))}
        </ul>
      )}
      </Handoff>
    </Card>
  );
}
