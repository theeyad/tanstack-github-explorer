import { userStore } from "@/stores/useUser";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { MagnifyingGlass } from "react-loader-spinner";
import GithubUser from "@/components/GithubUser/GithubUser";

export default function User() {
  const userName = userStore((state) => state.userName);
  const token = import.meta.env.VITE_GITHUB_TOKEN;

  const query = useQuery({
    queryKey: ["user", userName],
    queryFn: async () => {
      const response = await axios.get(
        `https://api.github.com/users/${userName}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    },
    retry: 1,
  });

  return (
    <div className="flex items-center justify-center w-full" style={{ minHeight: "calc(100vh - 64px)" }}>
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
          repos={query.data.repos_url}
        />
      ) : (
        <p>No user data found.</p>
      )}
    </div>
  );
}
