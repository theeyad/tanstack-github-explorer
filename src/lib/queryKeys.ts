export const queryKeys = {
  user: (userName: string) => ["user", userName] as const,
  repos: (userName: string) => ["user", userName, "repos"] as const,
  repo: (owner: string, repoName: string) => ["repo", owner, repoName] as const,
  repoLanguages: (owner: string, repoName: string) => ["repo", owner, repoName, "languages"] as const,
  repoStarred: (owner: string, repoName: string) => ["repo", owner, repoName, "starred"] as const,
};