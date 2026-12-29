import { useSearchParams } from "react-router-dom";
import ChannelList from "./ChannelList";
import { DEFAULT_CHANNEL, findChannel } from "./channels";

/**
 * Channel list beside the open conversation. The open channel lives in the URL
 * (/home?channel=live-signals). On phones, /home alone shows only the list, so
 * the browser's back button works.
 * @param {{ children: (channel: object, className: string) => React.ReactNode }} props
 */
export default function ChatLayout({ children }) {
  const [searchParams] = useSearchParams();
  const selected = findChannel(searchParams.get("channel"));
  const channel = selected ?? DEFAULT_CHANNEL;

  return (
    <div className="grid h-full min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] md:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
      <h1 className="sr-only">Chat</h1>
      <ChannelList activeId={channel.id} className={selected ? "hidden md:block" : ""} />
      {children(channel, selected ? "flex" : "hidden md:flex")}
    </div>
  );
}
