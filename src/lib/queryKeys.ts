export const queryKeys = {
  user: (userName: string) => ["user", userName] as const,
  repos: (userName: string) => ["user", userName, "repos"] as const,
  repo: (owner: string, repoName: string) => ["repo", owner, repoName] as const,
};
