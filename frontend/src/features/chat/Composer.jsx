import { useRef, useState } from "react";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";

const ACCEPTED_FILES = "image/jpeg,image/png,application/pdf";

/** `onAttach` is optional. Without it, the attach button is disabled. */
export default function Composer({ channelName, disabled, onSend, onAttach }) {
  const [text, setText] = useState("");
  const fileRef = useRef(null);

  const send = (event) => {
    event.preventDefault();
    if (disabled || !text.trim()) return;
    onSend(text.trim());
    setText("");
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
      <div className="mx-auto flex max-w-5xl items-end gap-2">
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
          className="h-11 w-11"
          disabled={!onAttach}
          onClick={() => fileRef.current.click()}
          aria-label={attachLabel}
          title={attachLabel}
        >
          <Icon name="paperclip" />
        </Button>
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={`Message ${channelName}`}
          placeholder="Write a message"
          className="max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-lg border border-control bg-bg px-3 py-2 placeholder:text-muted [field-sizing:content]"
        />
        <Button type="submit" size="icon" className="h-11 w-11" disabled={disabled || !text.trim()} aria-label="Send" title="Send">
          <Icon name="send" />
        </Button>
      </div>
    </form>
  );
}
