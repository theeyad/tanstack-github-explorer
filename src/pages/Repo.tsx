import { Link, useParams } from "react-router";
import { useRepo, useToggleStarRepo, useRepoStarred, useRepoLanguages } from "@/hooks/githubHooks";
import { useEffect, useRef, useState } from "react";
import { GoCopy } from "react-icons/go";
import { IoIosDoneAll } from "react-icons/io";
import { CiStar } from "react-icons/ci";
import { Skeleton } from "@/components/ui/skeleton";

export default function Repo() {
  const { username, repoName } = useParams();
  const repoQuery = useRepo(username ?? "", repoName ?? "");
  const repo = repoQuery.data;

  const toCopyText: string = repo?.clone_url ?? "";
  const [copied, setCopied] = useState<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  const repoStarredQuery = useRepoStarred(username ?? "", repoName ?? "");
  const isStarred = repoStarredQuery.data ?? false;

  const repoLanguagesQuery = useRepoLanguages(username ?? "", repoName ?? "", !!repo);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!username || !repoName) {
    return (
      <div className="repo px-6 py-12">
        <div
          className="flex items-center justify-center w-full"
          style={{ minHeight: "calc(100vh - 64px)" }}
        >
          <p>Repository information is missing from the URL.</p>
        </div>
      </div>
    );
  }

  const toggleStarMutation = useToggleStarRepo();

  const handleStarClick = () => {
    if (!username || !repoName) return;
    toggleStarMutation.mutate({
      owner: username,
      repoName,
      isStarred,
    });
  };

  return (
    <div className="repo px-6 py-8">
      <div className="repo-header flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold">{repo?.name ?? repoName}</h1>
            <p className="text-[#9198a1] mt-1">
              {username}/{repoName}
            </p>
          </div>
        </div>

        <Link
          to={`/user/${username}`}
          className="inline-block rounded-md bg-[#1f2328] px-4 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#262c36]"
        >
          Back to Repositories
        </Link>
      </div>

      {repoQuery.isLoading ? (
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
      ) : repoQuery.isError ? (
        <div
          className="flex items-center justify-center w-full"
          style={{ minHeight: "calc(100vh - 64px)" }}
        >
          <p>Error loading repository details.</p>
        </div>
      ) : !repo ? (
        <div
          className="flex items-center justify-center w-full"
          style={{ minHeight: "calc(100vh - 64px)" }}
        >
          <p>Repository not found.</p>
        </div>
      ) : (
        <div className="repo-details grid gap-6 grid-cols-1 lg:grid-cols-[1.5fr_1fr]">
          <div className="bg-[#1f2328] p-6 rounded-md shadow-[0_0_0_1px_rgba(255,255,255,0.05)]">
            <p className="text-sm uppercase tracking-[0.25em] text-[#9198a1] mb-3">
              Repository description
            </p>
            <p className="text-lg text-white">
              {repo.description ?? "No description available."}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Stars</p>
                <p className="text-xl font-semibold">{repo.stargazers_count}</p>
              </div>
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Forks</p>
                <p className="text-xl font-semibold">{repo.forks_count}</p>
              </div>
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Open Issues</p>
                <p className="text-xl font-semibold">
                  {repo.open_issues_count}
                </p>
              </div>
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Primary Language</p>
                <p className="text-xl font-semibold">
                  {repo.language ?? "Unknown"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm text-[#9198a1] mb-2">Languages</p>
              {repoLanguagesQuery.isLoading ? (
                <div className="h-3 w-full bg-[#131516] rounded-full animate-pulse" />
              ) : repoLanguagesQuery.data && Object.keys(repoLanguagesQuery.data).length > 0 ? (
                (() => {
                  const langs = repoLanguagesQuery.data;
                  const totalBytes = Object.values(langs).reduce((a: any, b: any) => a + b, 0) as number;
                  const colors = ["#e34c26", "#563d7c", "#f1e05a", "#3178c6", "#c6538c", "#b07219", "#89e051"];
                  return (
                    <div className="flex h-3 w-full rounded-full overflow-hidden">
                      {Object.entries(langs).map(([lang, bytes], idx) => {
                        const width = `${((bytes as number) / totalBytes) * 100}%`;
                        const color = colors[idx % colors.length];
                        return (
                          <div
                            key={lang}
                            title={`${lang}: ${((bytes as number) / totalBytes * 100).toFixed(1)}%`}
                            style={{ width, backgroundColor: color }}
                          />
                        );
                      })}
                    </div>
                  );
                })()
              ) : (
                <p className="text-sm text-[#9198a1]">No language data</p>
              )}
            </div>

            <button
              onClick={() => handleStarClick()}
              disabled={toggleStarMutation.isPending || repoStarredQuery.isLoading}
              className="star-repo flex items-center gap-2 rounded-md bg-[#131516] p-4 mt-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CiStar size={22} />
              {toggleStarMutation.isPending
                ? "Pending..."
                : repoStarredQuery.isLoading
                ? "Loading status..."
                : isStarred
                ? "Unstar Repo"
                : "Star Repo"}
            </button>
          </div>

          <div className="bg-[#1f2328] p-6 rounded-md shadow-[0_0_0_1px_rgba(255,255,255,0.05)]">
            <div className="space-y-4">
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Created</p>
                <p className="text-base font-semibold text-white">
                  {new Date(repo.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Updated</p>
                <p className="text-base font-semibold text-white">
                  {new Date(repo.updated_at).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1]">Default branch</p>
                <p className="text-base font-semibold text-white">
                  {repo.default_branch}
                </p>
              </div>
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1] mb-2">Clone Repo</p>
                <div className="flex items-center gap-4">
                  <input
                    id="clone-repo"
                    name="clone-repo"
                    className="min-w-0 flex-1 text-base font-semibold break-all focus:outline-0"
                    value={toCopyText}
                  />
                  <button
                    className="cursor-pointer"
                    onClick={() =>
                      navigator.clipboard.writeText(toCopyText).then(() => {
                        setCopied(true);
                        timeoutRef.current = window.setTimeout(() => {
                          setCopied(false);
                          timeoutRef.current = null;
                        }, 2000);
                      })
                    }
                  >
                    {!copied ? <GoCopy /> : <IoIosDoneAll />}
                  </button>
                </div>
              </div>
              <div className="rounded-md bg-[#131516] p-4">
                <p className="text-sm text-[#9198a1] mb-2">View in Github</p>
                <Link
                  to={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-semibold text-[#a0d8ff] hover:text-white break-all"
                >
                  {repo.html_url}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
