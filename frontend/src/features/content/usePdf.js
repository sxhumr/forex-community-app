import { useEffect, useState } from "react";
import { requestFileAccess } from "./contentAccess";

async function openPdf({ fileId, url }) {
  const [pdfjs, worker, access] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
    fileId ? requestFileAccess(fileId) : { url },
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs.getDocument({ url: access.url });
}

/** Loads a PDF from a protected `fileId`, or from a plain `url`. */
export function usePdf({ fileId, url }) {
  const [state, setState] = useState({ status: "loading", pdf: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let task;
    openPdf({ fileId, url })
      .then((loadingTask) => {
        task = loadingTask;
        if (!active) return task.destroy();
        return task.promise.then((pdf) => active && setState({ status: "ready", pdf }));
      })
      .catch(() => active && setState({ status: "error", pdf: null }));

    return () => {
      active = false;
      task?.destroy();
    };
  }, [fileId, url, attempt]);

  const retry = () => {
    setState({ status: "loading", pdf: null });
    setAttempt((count) => count + 1);
  };

  return { ...state, retry };
}
