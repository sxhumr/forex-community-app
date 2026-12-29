import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";
import MembersOnly from "../access/MembersOnly";
import HoldToView from "../content/HoldToView";
import ProtectedContent from "../content/ProtectedContent";
import Watermark from "../content/Watermark";
import Watchlist from "../market/Watchlist";
import Composer from "./Composer";
import ConnectionBanner from "./ConnectionBanner";
import MessageList from "./MessageList";

export default function Conversation({
  channel,
  chat,
  messages,
  isLocked,
  canPost,
  userId,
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
      <header className="flex h-12 shrink-0 items-center gap-1 border-b border-line px-2 sm:px-4">
        <Link
          to="/home"
          aria-label="Back to channels"
          className="grid h-10 w-10 place-items-center rounded-lg text-muted hover:text-fg md:hidden"
        >
          <Icon name="back" />
        </Link>
        <h2 id="channel-name" className="truncate font-semibold">
          {channel.name}
        </h2>
      </header>

      <ConnectionBanner status={chat.status} onReconnect={chat.reconnect} />

      <div className={`flex min-h-0 flex-1 flex-col ${showMarket ? "xl:flex-row-reverse" : ""}`}>
        {showMarket && (
          <aside className="max-h-48 shrink-0 overflow-y-auto border-b border-line bg-surface p-3 xl:max-h-none xl:w-80 xl:border-b-0 xl:border-l">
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
              channelName={channel.name}
              disabled={!isConnected}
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
