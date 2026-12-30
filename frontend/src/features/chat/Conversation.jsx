import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import MembersOnly from "../access/MembersOnly";
import HoldToView from "../content/HoldToView";
import ProtectedContent from "../content/ProtectedContent";
import Watermark from "../content/Watermark";
import Watchlist from "../market/Watchlist";
import Composer from "./Composer";
import ConnectionBanner from "./ConnectionBanner";
import ConversationHeader from "./ConversationHeader";
import MessageList from "./MessageList";

export default function Conversation({
  channel,
  chat,
  messages,
  isLocked,
  canPost,
  userId,
  draft,
  onDraftChange,
  onDelete,
  onAttach,
  onOpenAttachment,
  className = "",
}) {
  const isConnected = chat.status === "connected";
  const showMarket = channel.id === "market-analysis";

  const messageList = (
    <MessageList
      key={channel.id}
      messages={messages}
      loadStatus={chat.loadStatus}
      userId={userId}
      canDelete={isConnected}
      onDelete={onDelete}
      onRetry={chat.refresh}
      onOpenAttachment={onOpenAttachment}
    />
  );

  return (
    <section
      aria-labelledby="channel-name"
      className={`min-h-0 min-w-0 flex-col ${className}`}
    >
      <ConversationHeader name={channel.name} note={channel.note} />

      <ConnectionBanner status={chat.status} onReconnect={chat.reconnect} />
      {chat.isStale && chat.status === "connected" && (
        <Alert tone="warning" className="m-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex-1">Couldn&apos;t load the latest messages.</span>
          <Button variant="secondary" size="sm" onClick={chat.refresh}>
            Try again
          </Button>
        </Alert>
      )}

      <div className={`flex min-h-0 flex-1 flex-col ${showMarket ? "xl:flex-row-reverse" : ""}`}>
        {showMarket && (
          <aside aria-labelledby="watchlist-title" className="max-h-48 shrink-0 overflow-y-auto border-b border-line bg-surface p-3 xl:max-h-none xl:w-80 xl:border-b-0 xl:border-l">
            <Watchlist />
          </aside>
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            {isLocked ? (
              <MembersOnly />
            ) : channel.isPaid ? (
              <ProtectedContent className="h-full">
                {channel.holdToView ? <HoldToView>{messageList}</HoldToView> : messageList}
              </ProtectedContent>
            ) : (
              <div className="relative h-full overflow-hidden">
                {messageList}
                <Watermark />
              </div>
            )}
          </div>
          {!isLocked && canPost && (
            <Composer
              key={channel.id}
              channelName={channel.name}
              disabled={!isConnected}
              draft={draft}
              onDraftChange={onDraftChange}
              onSend={chat.sendMessage}
              onAttach={onAttach}
            />
          )}
          {!isLocked && !canPost && (
            <p className="shrink-0 border-t border-line bg-surface px-4 py-3 text-center text-sm text-muted">
              Only admins can post in this channel.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
