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
  return { data: response.data, linkHeader: response.headers.link };
}

export async function fetchRepo(owner: string, repoName: string) {
  const response = await axios.get(
    `https://api.github.com/repos/${owner}/${repoName}`,
    {
      headers,
    },
  );
  return response.data;
}

export async function starRepo(owner: string, repoName: string) {
  const response = await axios.put(
    `https://api.github.com/user/starred/${owner}/${repoName}`,
    null,
    { headers },
  );
  return response.data;
}

export async function unStarRepo(owner: string, repoName: string) {
  const response = await axios.delete(
    `https://api.github.com/user/starred/${owner}/${repoName}`,
    { headers },
  );
  return response.data;
}

export async function checkIfRepoStarred(owner: string, repoName: string): Promise<boolean> {
  try {
    await axios.get(`https://api.github.com/user/starred/${owner}/${repoName}`, {
      headers,
    });
    return true;
  } catch (error: any) {
    if (error.response && error.response.status === 404) {
      return false;
    }
    throw error;
  }
}

export async function fetchRepoLanguages(owner: string, repoName: string) {
  const response = await axios.get(
    `https://api.github.com/repos/${owner}/${repoName}/languages`,
    { headers }
  );
  return response.data;
}

