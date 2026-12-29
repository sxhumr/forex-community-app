import { useEffect, useId, useRef } from "react";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import DrmVideo from "./DrmVideo";
import PdfViewer from "./PdfViewer";
import ProtectedContent from "./ProtectedContent";

/** One viewer per file kind. Register new kinds here. */
const VIEWERS = { pdf: PdfViewer, "drm-video": DrmVideo };

/** Full-screen protected viewer. Mount it to open, and unmount it on close. */
export default function ContentDialog({ file, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const Viewer = VIEWERS[file.kind];

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg p-0 text-fg"
    >
      <div className="flex h-full flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 sm:px-4">
          <h2 id={titleId} className="min-w-0 flex-1 truncate font-semibold">
            {file.name}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close" title="Close">
            <Icon name="close" />
          </Button>
        </header>
        <ProtectedContent className="min-h-0 flex-1">
          <Viewer file={file} />
        </ProtectedContent>
      </div>
    </dialog>
  );
}
