import { useMemo, useState } from "react";
import { SkeletonLayer } from "../../components/ui/Skeleton";
import { useAccess } from "../access/access";
import { useSession } from "../auth/session";
import ContentDialog from "../content/ContentDialog";
import ChatLayout from "./ChatLayout";
import { ConversationSkeleton } from "./ChatSkeleton";
import Conversation from "./Conversation";
import { useChat } from "./useChat";
import { useMockMessages } from "./useMockMessages";

function ChatRoom({ channel, className }) {
  const { hasPaidAccess, isAdmin } = useAccess();
  const { session } = useSession();
  const isLocked = Boolean(channel.isPaid) && !hasPaidAccess;

  const chat = useChat(session, channel.id, { isLocked });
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
    <>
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
        className={className}
      />
      {openFile && <ContentDialog file={openFile} onClose={() => setOpenFile(null)} />}
    </>
  );
}

/** The room starts over when access changes, so the API can add or remove live channels. */
export default function ChatPage() {
  const { status, hasPaidAccess } = useAccess();

  return (
    <ChatLayout>
      {(channel, className) =>
        status === "loading" ? (
          <SkeletonLayer isLoading label="chat" className="min-h-0">
            <ConversationSkeleton channel={channel} className={`h-full ${className}`} />
          </SkeletonLayer>
        ) : (
          <ChatRoom key={String(hasPaidAccess)} channel={channel} className={className} />
        )
      }
    </ChatLayout>
  );
}
