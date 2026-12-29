import Icon from "../../components/ui/Icon";

const cardClass =
  "pressable mt-2 flex w-full max-w-sm items-center gap-3 rounded-control border border-line bg-bg p-3 text-left hover:border-control";

/** @param {{ attachment: import("./message").Attachment, onOpen: Function }} props */
export default function MessageAttachment({ attachment, onOpen }) {
  const { kind, name, url } = attachment;

  if (kind === "image") {
    return (
      <img
        src={url}
        alt={name}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="concealable mt-2 max-h-80 max-w-full rounded-control border border-line"
      />
    );
  }

  const content = (
    <>
      <Icon name="file" className="h-6 w-6 text-accent" />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block text-sm text-muted">{kind === "pdf" ? "View PDF" : "Open file"}</span>
      </span>
    </>
  );

  if (kind === "pdf") {
    return (
      <button type="button" onClick={() => onOpen(attachment)} className={cardClass}>
        {content}
      </button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={cardClass}>
      {content}
    </a>
  );
}
