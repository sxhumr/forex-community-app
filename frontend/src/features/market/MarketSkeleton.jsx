import { Skeleton } from "../../components/ui/Skeleton";

/** The chart, the table and their skeleton share this, so switching never moves the page. */
export const PLOT_HEIGHT = "h-[18.75rem] sm:h-[22rem] 2xl:h-[26rem]";

export const PlotSkeleton = () => <Skeleton className={`!rounded-control ${PLOT_HEIGHT}`} />;

export const HeadlineSkeleton = () => (
  <>
    <Skeleton className="h-10 w-48 sm:h-12 sm:w-60" />
    <Skeleton className="mt-1.5 h-5 w-32" />
  </>
);

export const FiguresSkeleton = () => (
  <>
    <div className="grid grid-cols-3 gap-4 border-t border-line pt-4">
      {[0, 1, 2].map((key) => (
        <div key={key} className="h-11 space-y-1.5">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-5 w-20" />
        </div>
      ))}
    </div>
    <Skeleton className="mt-4 h-5 w-64 max-w-full" />
  </>
);
