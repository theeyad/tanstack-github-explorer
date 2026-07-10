import axios from "axios";
import { numberOfReposPerTime } from "../consts/consts";

const token = import.meta.env.VITE_GITHUB_TOKEN;

const headers = {
  Accept: "application/vnd.github.v3+json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

export async function fetchUser(userName: string) {
  const response = await axios.get(`https://api.github.com/users/${userName}`, {
    headers,
  });
  return response.data;
}

export async function fetchUserRepos(userName: string, page: number = 1) {
  const response = await axios.get(
    `https://api.github.com/users/${userName}/repos?per_page=${numberOfReposPerTime}&page=${page}`,
    {
      headers,
    },
  );
  return response.data;
}

export async function fetchRepo
