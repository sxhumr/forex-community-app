import Button from "../../components/ui/Button";
import { DEFAULT_TRIGGERS } from "./protectionConfig";
import { useCaptureGuard } from "./useCaptureGuard";
import Watermark from "./Watermark";

/**
 * Discourages copying: watermarks its children, blocks casual copying, keeps
 * them out of print, and blanks them when a capture attempt is suspected.
 * A deterrent, not a guarantee. See docs/content-protection.md.
 *
 * @param {{ triggers?: Partial<import("./protectionConfig").ProtectionTriggers> }} props
 */
export default function ProtectedContent({ triggers, className = "", children }) {
  const { isSuspected, dismiss } = useCaptureGuard({ ...DEFAULT_TRIGGERS, ...triggers });
  const block = (event) => event.preventDefault();

  return (
    <div
      className={`protected-content relative overflow-hidden ${className}`}
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
    >
      {/* Stays mounted so scroll position and page number survive */}
      <div className={`h-full ${isSuspected ? "invisible" : ""}`}>{children}</div>
      {!isSuspected && <Watermark />}
      {isSuspected && (
        <div className="absolute inset-0 grid place-items-center bg-bg p-4">
          <Button variant="secondary" onClick={dismiss}>
            Show content
          </Button>
        </div>
      )}
    </div>
  );
}
