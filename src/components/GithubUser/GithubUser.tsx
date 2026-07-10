import { Link } from "react-router";
import { Button } from "../ui/button";
import { MagnifyingGlass } from "react-loader-spinner";
import { useUserRepos } from "@/hooks/githubHooks";

interface GithubUserProps {
  loginName: string;
  githubUserName: string;
  avatarUrl: string;
  url: string;
  createdAt: string;
  followers: number;
  following: number;
  publicRepos: number;
}

export default function GithubUser({
  githubUserName,
  loginName,
  avatarUrl,
  url,
  createdAt,
  followers,
  following,
  publicRepos,
}: GithubUserProps) {
  const reposQuery = useUserRepos(loginName);
  const repos = reposQuery.data?.pages.flatMap((page) => page) ?? [];

  return (
    <div className="github-user-grid grid grid-cols-1 md:grid-cols-6 lg:grid-cols-4 gap-6 px-6 my-12">
      <div className="user-data md:col-span-2 lg:col-span-1">
        <img
          className="rounded-full w-50 sm:w-60"
          src={avatarUrl}
          alt={githubUserName}
        />
        <h2 className="text-2xl sm:text-3xl md:text-2xl lg:text-3xl font-bold mt-4">
          {githubUserName}
        </h2>
        <p className="text-[#9198a1] mt-1">{loginName}</p>
        <Link to={url} target="_blank" rel="noopener noreferrer">
          <div className="link w-full bg-[#1f2328] hover:bg-[#262c36] transition-colors duration-300 text-center py-2 rounded-md my-3">
            View Profile
          </div>
        </Link>
        <div className="follow flex gap-4 items-center text-[#9198a1] mt-1 font-bold">
          <p className="">
            <span className="text-white mr-1">{followers}</span> Followers
          </p>
          <p> · </p>
          <p className="">
            <span className="text-white mr-1">{following}</span> Following
          </p>
        </div>
        <div className="created">
          <p className="text-[#9198a1] mt-2 font-bold">
            Joined:{" "}
            <span className="text-white">
              {new Date(createdAt).toLocaleDateString()}
            </span>
          </p>
        </div>
      </div>
      <div className="repos md:col-span-4 lg:col-span-3 mt-4 md:mt-0">
        <h3 className="text-xl sm:text-2xl md:text-xl lg:text-2xl font-bold mb-2">
          Public Repositories
        </h3>
        <p className="text-[#9198a1]">
          Total Public Repositories:{" "}
          <span className="text-white">{publicRepos}</span>
        </p>
        <div className="latest-repos grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {repos ? (
            reposQuery.isLoading ? (
              <div
                className="flex items-center justify-center w-full"
                style={{ minHeight: "calc(100vh - 64px)" }}
              >
                <MagnifyingGlass
                  visible={true}
                  height="80"
                  width="80"
                  ariaLabel="magnifying-glass-loading"
                  wrapperStyle={{}}
                  wrapperClass="magnifying-glass-wrapper"
                  glassColor="#c0efff"
                  color="#e15b64"
                />
              </div>
            ) : reposQuery.isError ? (
              <div
                className="flex items-center justify-center w-full"
                style={{ minHeight: "calc(100vh - 64px)" }}
              >
                <p>Error loading repositories.</p>
              </div>
            ) : repos.length === 0 ? (
              <div
                className="flex items-center justify-center w-full"
                style={{ minHeight: "calc(100vh - 64px)" }}
              >
                <p>No repositories found.</p>
              </div>
            ) : (
              repos.map((repo: any) => (
                <Link
                  key={repo.id}
                  to={`/user/${loginName}/repo/${repo.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="repo h-full bg-[#1f2328] hover:bg-[#262c36] transition-colors duration-300 p-4 rounded-md">
                    <h4 className="text-lg font-bold">{repo.name}</h4>
                    <p className="text-[#9198a1]">{repo.description}</p>
                  </div>
                </Link>
              ))
            )
          ) : (
            <div
              className="flex items-center justify-center w-full"
              style={{ minHeight: "calc(100vh - 64px)" }}
            >
              <p>Something went wrong, Probably acess token expired.</p>
            </div>
          )}
        </div>
        <div className="all-repos-btn mt-6 flex justify-center">
          <Button
            className="cursor-pointer px-4 py-6 bg-[#1f2328] hover:bg-[#262c36] transition-colors duration-300 text-center rounded-md"
            onClick={() => reposQuery.fetchNextPage()}
            disabled={!reposQuery.hasNextPage || reposQuery.isFetchingNextPage}
          >
            {reposQuery.isFetchingNextPage ? (
              <MagnifyingGlass
                visible={true}
                height="40"
                width="40"
                ariaLabel="magnifying-glass-loading"
                wrapperStyle={{}}
                wrapperClass="magnifying-glass-wrapper"
                glassColor="#c0efff"
                color="#e15b64"
              />
            ) : (
              `Load More Repositories`
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
