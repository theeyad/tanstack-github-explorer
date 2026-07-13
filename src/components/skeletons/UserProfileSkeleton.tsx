import { Skeleton } from "@/components/ui/skeleton";
import { numberOfReposPerTime } from "@/consts/consts";

export default function UserProfileSkeleton() {
  return (
    <div className="github-user-grid grid grid-cols-1 md:grid-cols-6 lg:grid-cols-4 gap-6 px-6 my-12 w-full max-w-7xl mx-auto">
      <div className="user-data md:col-span-2 lg:col-span-1 flex flex-col gap-4">
        <Skeleton className="w-50 h-50 sm:w-60 sm:h-60 rounded-full" />
        <Skeleton className="h-8 w-3/4 mt-4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-10 w-full mt-2" />
        <Skeleton className="h-4 w-full mt-2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="repos md:col-span-4 lg:col-span-3 mt-4 md:mt-0 flex flex-col gap-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-4 w-1/4" />
        <div className="latest-repos grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {Array.from({ length: numberOfReposPerTime }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-md bg-[#1f2328]" />
          ))}
        </div>
      </div>
    </div>
  );
}
