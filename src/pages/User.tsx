import { userStore } from "@/stores/useUser";
import { useUser } from "@/hooks/githubHooks";
import GithubUser from "@/components/GithubUser/GithubUser";
import UserProfileSkeleton from "@/components/skeletons/UserProfileSkeleton";

export default function User() {
  const userName = userStore((state) => state.userName);
  const query = useUser(userName);

  return (
    <div
      className="flex items-center justify-center w-full"
      style={{ minHeight: "calc(100vh - 64px)" }}
    >
      {query.isLoading ? (
        <UserProfileSkeleton />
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
