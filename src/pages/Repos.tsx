import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { userStore } from "@/stores/useUser";
import { Link } from "react-router";
import { MagnifyingGlass } from "react-loader-spinner";

export default function Repos() {
  const userName = userStore((state) => state.userName);
  const token = import.meta.env.VITE_GITHUB_TOKEN;

  const repos = useQuery({
    queryKey: ["repos", userName],
    queryFn: async () => {
      const response = await axios.get(
        `https://api.github.com/users/${userName}/repos`,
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
    <div className="repos">
      <h1 className="text-4xl text-center my-12">Repositories</h1>
      <div className="repos-grid grid grid-cols-1 md:grid-cols-2 gap-6 px-6 mb-12">
        {repos ? (
          repos.isLoading ? (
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
          ) : repos.isError ? (
            <div
              className="flex items-center justify-center w-full"
              style={{ minHeight: "calc(100vh - 64px)" }}
            >
              <p>Error loading repositories.</p>
            </div>
          ) : repos.data.length === 0 ? (
            <div
              className="flex items-center justify-center w-full"
              style={{ minHeight: "calc(100vh - 64px)" }}
            >
              <p>No repositories found.</p>
            </div>
          ) : (
            repos.data.map((repo: any) => (
              <Link
                key={repo.id}
                to={repo.html_url}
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
    </div>
  );
}
