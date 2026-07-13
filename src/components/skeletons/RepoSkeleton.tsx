import { Skeleton } from "@/components/ui/skeleton";

export default function RepoSkeleton() {
  return (
        <div className="repo-details grid gap-6 grid-cols-1 lg:grid-cols-[1.5fr_1fr] w-full">
          <div className="bg-[#1f2328] p-6 rounded-md shadow-[0_0_0_1px_rgba(255,255,255,0.05)] flex flex-col gap-4">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-24 w-full rounded-md" />
              <Skeleton className="h-24 w-full rounded-md" />
              <Skeleton className="h-24 w-full rounded-md" />
              <Skeleton className="h-24 w-full rounded-md" />
            </div>
            <Skeleton className="h-16 w-full mt-4 rounded-md" />
          </div>
          <div className="bg-[#1f2328] p-6 rounded-md shadow-[0_0_0_1px_rgba(255,255,255,0.05)] flex flex-col gap-4">
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
            <Skeleton className="h-20 w-full rounded-md" />
          </div>
        </div>
  );
}
