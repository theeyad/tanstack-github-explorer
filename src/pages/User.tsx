import { userStore } from "@/stores/useUser";
import { useUser } from "@/hooks/githubHooks";
import { MagnifyingGlass } from "react-loader-spinner";
import GithubUser from "@/components/GithubUser/GithubUser";

export default function User() {
  const userName = userStore((state) => state.userName);
  const query = useUser(userName);

  return (
    <div
      className="flex items-center justify-center w-full"
      style={{ minHeight: "calc(100vh - 64px)" }}
    >
      {query.isLoading ? (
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
      ) : query.isError ? (
        <p>Error loading user data.</p>
      ) : query.data ? (
        <GithubUser
          githubUserName={query.data.name}
          loginName={query.data.login}
          avatarUrl={query.data.avatar_url}
          url={query.data.html_url}
          createdAt={query.data.created_at}
          followers={query.data.followers}
          following={query.data.following}
          publicRepos={query.data.public_repos}
        />
      ) : (
        <p>No user data found.</p>
      )}
    </div>
  );
}
