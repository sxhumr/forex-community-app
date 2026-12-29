import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import StateMessage from "../../components/ui/StateMessage";
import { useAccess } from "../access/access";
import { useSession } from "../auth/session";
import ContentDialog from "../content/ContentDialog";
import ChannelList from "./ChannelList";
import Conversation from "./Conversation";
import { DEFAULT_CHANNEL, findChannel } from "./channels";
import { useChat } from "./useChat";
import { useMockMessages } from "./useMockMessages";

/** Starts over when access changes, so the API can add or remove live channels. */
export default function ChatPage() {
  const { status, hasPaidAccess } = useAccess();
  if (status === "loading") return <StateMessage title="Loading chat…" />;
  return <Chat key={String(hasPaidAccess)} />;
}

/**
 * The open channel lives in the URL (/home?channel=live-signals). On phones,
 * /home alone shows the channel list, so the browser's back button works.
 */
function Chat() {
  const { hasPaidAccess, isAdmin } = useAccess();
  const { session } = useSession();
  const [searchParams] = useSearchParams();
  const selected = findChannel(searchParams.get("channel"));
  const channel = selected ?? DEFAULT_CHANNEL;
  const isLocked = Boolean(channel.isPaid) && !hasPaidAccess;

  const chat = useChat(session.token, channel.id, { isLocked });
  const { mockMessages, attachMock, removeMock } = useMockMessages(session, channel.id);
  const [openFile, setOpenFile] = useState(null);

  const messages = useMemo(
    () =>
      [...chat.messages, ...mockMessages].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [chat.messages, mockMessages]
  );

  const handleDelete = (id) =>
    mockMessages.some((message) => message.id === id) ? removeMock(id) : chat.deleteMessage(id);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] md:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
      <h1 className="sr-only">Chat</h1>
      <ChannelList activeId={channel.id} className={selected ? "hidden md:block" : ""} />
      <Conversation
        channel={channel}
        chat={chat}
        messages={messages}
        isLocked={isLocked}
        canPost={!channel.adminPosts || isAdmin}
        userId={session.userId}
        onDelete={handleDelete}
        onAttach={attachMock}
        onOpenAttachment={setOpenFile}
        className={selected ? "flex" : "hidden md:flex"}
      />
      {openFile && <ContentDialog file={openFile} onClose={() => setOpenFile(null)} />}
    </div>
  );
}
