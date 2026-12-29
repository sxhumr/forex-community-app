import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Icon from "../../components/ui/Icon";
import Handoff from "../../components/ui/Skeleton";
import StateMessage from "../../components/ui/StateMessage";
import ContentDialog from "./ContentDialog";
import { listFiles } from "./contentAccess";
import LibraryLayout from "./LibraryLayout";
import { FILE_GRID, FilesSkeleton } from "./LibrarySkeleton";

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
    <LibraryLayout>
      <Handoff isLoading={status === "loading"} label="files" skeleton={<FilesSkeleton />}>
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
          <Card>
            <StateMessage title="No files yet">
              Course files will appear here once shared.
            </StateMessage>
          </Card>
        )}
        {files.length > 0 && (
          <ul className={FILE_GRID}>
            {files.map((file) => (
              <li key={file.fileId}>
                <button
                  type="button"
                  onClick={() => setOpenFile(file)}
                  className="pressable flex h-full min-h-36 w-full items-start gap-4 rounded-card border border-line bg-surface p-5 text-left shadow-card hover:border-accent"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-control bg-accent/10 text-accent">
                    <Icon name="file" className="h-6 w-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg font-bold leading-snug">{file.name}</span>
                    <span className="mt-1 block text-sm text-muted">{file.description}</span>
                    {file.isMock && (
                      <span className="mt-2 inline-block rounded-md border border-warning/50 px-1.5 text-xs font-medium text-warning">
                        Sample
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Handoff>
      {openFile && <ContentDialog file={openFile} onClose={() => setOpenFile(null)} />}
    </LibraryLayout>
  );
}
