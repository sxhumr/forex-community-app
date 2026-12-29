import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import StateMessage from "../../components/ui/StateMessage";
import ContentDialog from "./ContentDialog";
import { listFiles } from "./contentAccess";

function useFiles() {
  const [state, setState] = useState({ status: "loading", files: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    listFiles()
      .then((files) => active && setState({ status: "ready", files }))
      .catch(() => active && setState({ status: "error", files: [] }));
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setState({ status: "loading", files: [] });
    setAttempt((count) => count + 1);
  };

  return { ...state, retry };
}

export default function LibraryPage() {
  const { status, files, retry } = useFiles();
  const [openFile, setOpenFile] = useState(null);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <h1 className="text-2xl font-semibold">Library</h1>
        <p className="mt-1 text-muted">
          Course files open here for viewing only. Each page shows your name, ID and the time.
        </p>

        {status === "loading" && <StateMessage title="Loading files…" />}
        {status === "error" && (
          <StateMessage
            tone="error"
            title="Couldn't load files"
            action={
              <Button variant="secondary" onClick={retry}>
                Try again
              </Button>
            }
          />
        )}
        {status === "ready" && files.length === 0 && (
          <StateMessage title="No files yet">Course files will appear here once shared.</StateMessage>
        )}

        {files.length > 0 && (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {files.map((file) => (
              <li key={file.fileId}>
                <button
                  type="button"
                  onClick={() => setOpenFile(file)}
                  className="flex h-full w-full items-start gap-3 rounded-xl border border-line bg-surface p-4 text-left hover:border-control"
                >
                  <Icon name="file" className="mt-0.5 h-6 w-6 text-accent" />
                  <span className="min-w-0">
                    <span className="block font-medium">{file.name}</span>
                    <span className="mt-1 block text-sm text-muted">{file.description}</span>
                    {file.isMock && (
                      <span className="mt-2 inline-block rounded border border-warning/50 px-1.5 text-xs text-warning">
                        Sample
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {openFile && <ContentDialog file={openFile} onClose={() => setOpenFile(null)} />}
    </div>
  );
}
