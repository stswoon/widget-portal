import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="taPortalPageLoading page-container grid grid-cols-12 gap-4 py-8">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index} className="col-span-12 flex flex-col gap-2 min-[901px]:col-span-4">
          <Skeleton className="h-[118px] w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
