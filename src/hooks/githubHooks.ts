import {
  fetchUser,
  fetchUserRepos,
  fetchRepo,
  starRepo,
  unStarRepo,
  checkIfRepoStarred,
  fetchRepoLanguages,
} from "../api/github";
import { queryKeys } from "@/lib/queryKeys";
import {
  useQuery,
  useInfiniteQuery,
  keepPreviousData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { numberOfReposPerTime } from "../consts/consts";

interface mutationFn {
  owner: string;
  repoName: string;
  isStarred: boolean;
}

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

export function useRepo(owner: string, repoName: string) {
  return useQuery({
    queryKey: queryKeys.repo(owner, repoName),
    queryFn: () => fetchRepo(owner, repoName),
    enabled: !!owner && !!repoName,
  });
}

export function useRepoStarred(owner: string, repoName: string) {
  return useQuery({
    queryKey: queryKeys.repoStarred(owner, repoName),
    queryFn: () => checkIfRepoStarred(owner, repoName),
    enabled: !!owner && !!repoName,
  });
}

export function useRepoLanguages(owner: string, repoName: string, isRepoDataLoaded: boolean) {
  return useQuery({
    queryKey: queryKeys.repoLanguages(owner, repoName),
    queryFn: () => fetchRepoLanguages(owner, repoName),
    enabled: !!owner && !!repoName && isRepoDataLoaded,
  });
}

export function useToggleStarRepo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ owner, repoName, isStarred }: mutationFn) =>
      isStarred ? unStarRepo(owner, repoName) : starRepo(owner, repoName),
    onSuccess: (_data, variables) => {
      const repoKey = queryKeys.repo(variables.owner, variables.repoName);
      const starredKey = queryKeys.repoStarred(variables.owner, variables.repoName);

      // 1. Manually update the starred status
      queryClient.setQueryData(starredKey, !variables.isStarred);

      // 2. Manually update the star count to bypass browser caching
      queryClient.setQueryData(repoKey, (old: any) => {
        if (!old) return old;
        return {
          ...old,
          stargazers_count: Math.max(0, old.stargazers_count + (variables.isStarred ? -1 : 1)),
        };
      });
    },
    retry: 3,
  });
}
