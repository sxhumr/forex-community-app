import { useRef, useState } from "react";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import { MAX_MESSAGE_LENGTH } from "./message";

const ACCEPTED_FILES = "image/jpeg,image/png,application/pdf";

/**
 * Mount with a `key` per channel. `onSend` resolves to null once sent, otherwise
 * to the problem, and the text goes back in this channel's draft even if another
 * channel is open by then. Without `onAttach`, the attach button is disabled.
 * @param {{
 *   draft: import("./useDrafts").Draft,
 *   onDraftChange: (update: (draft: import("./useDrafts").Draft) => import("./useDrafts").Draft) => void,
 *   onSend: (text: string) => Promise<string | null>,
 * }} props
 */
export default function Composer({ channelName, disabled, draft, onDraftChange, onSend, onAttach }) {
  const { text, problem } = draft;
  const [isSending, setIsSending] = useState(false);
  const fileRef = useRef(null);

  const send = async (event) => {
    event.preventDefault();
    const message = text.trim();
    if (disabled || isSending || !message) return;
    onDraftChange(() => ({ text: "", problem: null }));
    setIsSending(true);
    const newProblem = await onSend(message);
    setIsSending(false);
    if (!newProblem) return;
    onDraftChange((current) => ({
      text: current.text ? `${message}\n${current.text}` : message,
      problem: newProblem,
    }));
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
      {problem && <Alert className="mx-auto mb-2 max-w-4xl">{problem}</Alert>}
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
          onChange={(e) => {
            const { value } = e.target;
            onDraftChange((current) => ({ ...current, text: value }));
          }}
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
