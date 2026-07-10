import { fetchUser, fetchUserRepos } from "../api/github";
import { queryKeys } from "@/lib/queryKeys";
import {
  useQuery,
  useInfiniteQuery,
  keepPreviousData,
} from "@tanstack/react-query";
import { numberOfReposPerTime } from "../consts/consts";

export function useUser(userName: string) {
  return useQuery({
    queryKey: queryKeys.user(userName),
    queryFn: () => fetchUser(userName),
    enabled: !!userName,
  });
}

export function useUserRepos(userName: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.repos(userName),
    queryFn: ({ pageParam }) => fetchUserRepos(userName, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === numberOfReposPerTime
        ? allPages.length + 1
        : undefined;
    },
    enabled: !!userName,
    placeholderData: keepPreviousData,
  });
}
