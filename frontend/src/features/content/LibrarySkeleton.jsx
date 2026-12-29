import Card from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import LibraryLayout from "./LibraryLayout";

export const FILE_GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export const FilesSkeleton = () => (
  <div className={FILE_GRID}>
    {[0, 1, 2].map((key) => (
      <Card key={key} className="flex min-h-36 gap-4 p-5">
        <Skeleton className="h-12 w-12 shrink-0 !rounded-control" />
        <div className="flex-1 space-y-2.5 pt-1">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
      </Card>
    ))}
  </div>
);

export default function LibrarySkeleton() {
  return (
    <LibraryLayout>
      <FilesSkeleton />
    </LibraryLayout>
  );
}
