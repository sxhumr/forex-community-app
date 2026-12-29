import { useEffect, useRef, useState } from "react";
import { useSession } from "../auth/session";
import { stampCanvas, watermarkText } from "./watermark";

const MAX_PIXEL_RATIO = 2;

/** Renders one PDF page to a canvas, with the watermark drawn into it. */
export default function PdfPage({ pdf, pageNumber, width }) {
  const { session } = useSession();
  const holderRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let task;
    let active = true;

    async function render() {
      const page = await pdf.getPage(pageNumber);
      if (!active) return;
      const scale = width / page.getViewport({ scale: 1 }).width;
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const viewport = page.getViewport({ scale: scale * ratio });

      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${width}px`;
      canvas.style.display = "block";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `Page ${pageNumber} of ${pdf.numPages}`);

      task = page.render({ canvas, viewport });
      await task.promise;
      if (!active) return;
      stampCanvas(canvas, watermarkText(session));
      // Swap in the finished page, so the old one stays up while this renders
      holderRef.current.replaceChildren(canvas);
      setFailed(false);
    }

    render().catch(() => active && setFailed(true));
    return () => {
      active = false;
      task?.cancel();
    };
  }, [pdf, pageNumber, width, session]);

  return (
    <>
      {failed && (
        <p role="alert" className="p-4 text-center text-danger">
          Couldn&apos;t show this page.
        </p>
      )}
      <div ref={holderRef} hidden={failed} className="concealable mx-auto w-fit" />
    </>
  );
}
