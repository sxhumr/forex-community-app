import { useState } from "react";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import Handoff from "../../components/ui/Handoff";
import Icon from "../../components/ui/Icon";
import LoadError from "../../components/ui/LoadError";
import StateMessage from "../../components/ui/StateMessage";
import { useLoad } from "../../hooks/useLoad";
import ContentDialog from "./ContentDialog";
import { listFiles } from "./contentAccess";
import LibraryLayout from "./LibraryLayout";
import { FILE_GRID, FilesSkeleton } from "./LibrarySkeleton";

export default function LibraryPage() {
  const { status, data, retry } = useLoad(listFiles);
  const files = data ?? [];
  const [openFile, setOpenFile] = useState(null);

  return (
    <LibraryLayout>
      <Handoff isLoading={status === "loading"} label="files" skeleton={<FilesSkeleton />}>
        {status === "error" && <LoadError title="Couldn't load files" onRetry={retry} />}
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
                      <Badge className="mt-2 inline-block">Sample</Badge>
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
