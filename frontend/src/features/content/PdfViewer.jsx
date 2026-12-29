import { useEffect, useRef, useState } from "react";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Spinner from "../../components/ui/Spinner";
import StateMessage from "../../components/ui/StateMessage";
import HoldToView from "./HoldToView";
import PdfPage from "./PdfPage";
import { usePdf } from "./usePdf";

const ZOOM_STEP = 0.25;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const MAX_PAGE_WIDTH = 960;
const GUTTER = 24;

/**
 * View-only PDF viewer with no download, print or share controls. Use it
 * inside ProtectedContent.
 */
export default function PdfViewer({ file }) {
  const { status, pdf, retry } = usePdf(file);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [availableWidth, setAvailableWidth] = useState(0);
  const areaRef = useRef(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAvailableWidth(entry.contentRect.width));
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, []);

  const pageCount = pdf?.numPages ?? 0;
  const goTo = (page) => {
    setPageNumber(Math.min(Math.max(page, 1), pageCount));
    areaRef.current.scrollTop = 0;
  };
  const changeZoom = (step) =>
    setZoom((value) => Math.min(Math.max(value + step, MIN_ZOOM), MAX_ZOOM));

  const handleKeyDown = (event) => {
    if (!pdf || zoom > 1) return; // When zoomed in, arrow keys scroll the page
    if (event.key === "ArrowRight") goTo(pageNumber + 1);
    if (event.key === "ArrowLeft") goTo(pageNumber - 1);
  };

  const pageWidth = Math.floor(Math.min(availableWidth - GUTTER, MAX_PAGE_WIDTH) * zoom);

  return (
    <div className="flex h-full flex-col" onKeyDown={handleKeyDown}>
      <div className="min-h-0 flex-1">
        <HoldToView>
          <div
            ref={areaRef}
            tabIndex={0}
            role="region"
            aria-label="Document page"
            className="h-full overflow-auto bg-raised p-3 -outline-offset-2"
          >
            {status === "loading" && (
              <div className="grid h-full place-items-center text-muted">
                <Spinner label="Opening document" showLabel className="h-6 w-6" />
              </div>
            )}
            {status === "error" && (
              <StateMessage
                tone="error"
                title="Couldn't open this document"
                action={
                  <Button variant="secondary" onClick={retry}>
                    Try again
                  </Button>
                }
              >
                Your access may have expired, or the connection dropped.
              </StateMessage>
            )}
            {pdf && pageWidth > 0 && <PdfPage pdf={pdf} pageNumber={pageNumber} width={pageWidth} />}
          </div>
        </HoldToView>
      </div>

      {pdf && (
        <div
          role="toolbar"
          aria-label="Document controls"
          className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-t border-line bg-surface p-2"
        >
          <Button variant="ghost" size="icon" aria-label="Previous page" disabled={pageNumber === 1} onClick={() => goTo(pageNumber - 1)}>
            <Icon name="back" />
          </Button>
          <span aria-live="polite" className="min-w-20 text-center text-sm tabular-nums">
            {pageNumber} of {pageCount}
          </span>
          <Button variant="ghost" size="icon" aria-label="Next page" disabled={pageNumber === pageCount} onClick={() => goTo(pageNumber + 1)}>
            <Icon name="next" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => changeZoom(-ZOOM_STEP)}>
            <Icon name="minus" />
          </Button>
          <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => changeZoom(ZOOM_STEP)}>
            <Icon name="plus" />
          </Button>
        </div>
      )}
    </div>
  );
}
