import Card from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import MembersLayout from "./MembersLayout";

export const MemberRowsSkeleton = () => (
  <Card className="divide-y divide-line px-4 sm:px-6">
    {[0, 1, 2, 3].map((key) => (
      <div key={key} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
        <div className="flex h-[4.25rem] flex-1 items-start gap-3">
          <Skeleton className="h-10 w-10 shrink-0 !rounded-full" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3.5 w-48 max-w-full" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        </div>
        <Skeleton className="h-10 w-72 max-w-full" />
      </div>
    ))}
  </Card>
);

export default function MembersSkeleton() {
  return (
    <MembersLayout>
      <Skeleton className="mb-1.5 h-5 w-44" />
      <Skeleton className="mb-4 h-12 w-full !rounded-control" />
      <MemberRowsSkeleton />
    </MembersLayout>
  );
}
