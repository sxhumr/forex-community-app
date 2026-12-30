import { useRef, useState } from "react";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import { MAX_MESSAGE_LENGTH } from "./message";

const ACCEPTED_FILES = "image/jpeg,image/png,application/pdf";

/**
 * `onSend` resolves to whether the message was confirmed. If not, the text goes
 * back in the box. `onAttach` is optional. Without it, the attach button is disabled.
 */
export default function Composer({ channelName, disabled, onSend, onAttach }) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isUnconfirmed, setIsUnconfirmed] = useState(false);
  const fileRef = useRef(null);

  const send = async (event) => {
    event.preventDefault();
    const message = text.trim();
    if (disabled || isSending || !message) return;
    setText("");
    setIsUnconfirmed(false);
    setIsSending(true);
    const wasSent = await onSend(message);
    setIsSending(false);
    if (wasSent) return;
    setIsUnconfirmed(true);
    setText((current) => (current ? `${message}\n${current}` : message));
  };

  // Enter sends with a keyboard; on touch screens it adds a line
  const handleKeyDown = (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    send(event);
  };

  const handleFile = (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (file) onAttach(file);
  };

  const attachLabel = onAttach ? "Attach an image or PDF" : "Attachments aren't available yet";

  return (
    <form onSubmit={send} className="shrink-0 border-t border-line bg-surface p-2 sm:p-3">
      {isUnconfirmed && (
        <Alert className="mx-auto mb-2 max-w-4xl">
          Couldn&apos;t confirm that your message was sent. Check the chat before sending it again.
        </Alert>
      )}
      <div className="mx-auto flex max-w-4xl items-end gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED_FILES}
          onChange={handleFile}
          hidden
        />
        <Button
          variant="ghost"
          size="icon"
          disabled={!onAttach}
          onClick={() => fileRef.current.click()}
          aria-label={attachLabel}
          title={attachLabel}
        >
          <Icon name="paperclip" />
        </Button>
        <textarea
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={`Message ${channelName}`}
          placeholder="Write a message"
          className="max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-control border border-control bg-bg px-3.5 py-2 transition-colors duration-fast hover:border-fg/60 focus:border-accent placeholder:text-muted [field-sizing:content]"
        />
        <Button
          type="submit"
          size="icon"
          disabled={disabled || !text.trim()}
          isBusy={isSending}
          busyLabel="Sending"
          aria-label="Send"
          title="Send"
        >
          <Icon name="send" />
        </Button>
      </div>
    </form>
  );
}
