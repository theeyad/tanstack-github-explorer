# Project 2 — TanStack Query: GitHub Repository Explorer

## Purpose

Every TanStack concept maps to a real server-state problem you will face in production.
The GitHub public API is used because it requires no backend setup, returns rich enough data
to hit pagination, caching, and dependent queries, and is rate-limited enough to make
caching behavior visible and meaningful.

---

## TanStack Query Concepts You Must Cover

| Concept | Where You'll Use It |
|---|---|
| `useQuery` basic fetch | Fetch user profile |
| `queryKey` design | Every query in the project |
| `enabled` option | Fetch repos only after user is loaded |
| `staleTime` / `gcTime` | Configured globally + per query |
| `isLoading` / `isFetching` / `isError` states | Every UI component |
| `useInfiniteQuery` | Paginated repo list |
| `useMutation` | Star / unstar a repo |
| `invalidateQueries` | Refresh repo list after mutation |
| `QueryClient` + `QueryClientProvider` | App setup |
| `placeholderData` / `keepPreviousData` | Smooth pagination UX |
| Dependent queries | Language filter fetches after repos load |
| DevTools | Installed and used throughout |

If you finish without hitting all 12, the project is incomplete.

---

## Tech Stack

- React + Vite + TypeScript
- TanStack Query v5 (`@tanstack/react-query`)
- TanStack Query DevTools (`@tanstack/react-query-devtools`)
- React Router DOM (3 pages)
- TailwindCSS + shadcn/ui
- GitHub REST API (public endpoints — no auth needed for read operations)
- Zustand (optional — for storing the searched username across pages)

---

## GitHub API Endpoints You Will Use

| Endpoint | Purpose |
|---|---|
| `GET /users/{username}` | User profile |
| `GET /users/{username}/repos?per_page=10&page={n}` | Paginated repos |
| `GET /repos/{owner}/{repo}` | Single repo detail |
| `GET /repos/{owner}/{repo}/languages` | Language breakdown |
| `PUT /user/starred/{owner}/{repo}` | Star a repo (requires auth token) |
| `DELETE /user/starred/{owner}/{repo}` | Unstar a repo (requires auth token) |

**Rate limit:** 60 requests/hour unauthenticated. This forces you to appreciate caching.
Use a GitHub personal access token (PAT) in `.env` to increase this to 5000/hour and
to enable the star/unstar mutation.

---

## Pages

### 1. Search Page `/`
- Input field to enter a GitHub username
- On submit: navigate to `/user/{username}`
- Show recent searches (stored in localStorage or Zustand)

### 2. User Profile Page `/user/:username`
- Shows user profile (avatar, name, bio, followers, following, public repos count)
- Shows paginated list of repositories below the profile
- Each repo card links to `/user/:username/repo/:repoName`

### 3. Repository Detail Page `/user/:username/repo/:repoName`
- Shows full repo info (description, stars, forks, open issues, license)
- Shows language breakdown as a visual bar
- Star / Unstar button (mutation)
- "Back to profile" link

---

## Component Tree

```
App
├── QueryClientProvider       ← wraps everything
├── ReactQueryDevtools        ← bottom of screen during development
└── Routes
    ├── SearchPage
    ├── UserProfilePage
    │   ├── UserProfileCard   ← useQuery: user profile
    │   ├── RepoList          ← useInfiniteQuery: repos
    │   │   └── RepoCard[]
    │   └── LoadMoreButton
    └── RepoDetailPage
        ├── RepoInfo          ← useQuery: single repo
        ├── LanguageBar       ← useQuery: languages (dependent on repoInfo)
        └── StarButton        ← useMutation: star/unstar
```

---

## QueryClient Setup

```ts
// main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // 5 minutes — data stays fresh, no refetch on focus
      gcTime: 1000 * 60 * 10,     // 10 minutes — cache kept in memory after unmount
      retry: 2,                    // retry failed requests twice
      refetchOnWindowFocus: false, // disable for learning — enable later and observe
    },
  },
})
```

**Why these values:** GitHub data doesn't change by the second. 5-minute staleTime means
navigating back to a profile won't trigger a new network request — the cache is served
instantly. This is the core caching behavior you need to observe.

---

## Query Key Design — Critical

Query keys must be structured, not random strings.
Every key is an array. The structure determines cache isolation and invalidation targeting.

```ts
// User profile
['user', username]

// User repos (paginated)
['user', username, 'repos']

// Single repo
['repo', owner, repoName]

// Repo languages
['repo', owner, repoName, 'languages']
```

**Rule:** Keys that share a prefix can be invalidated together.
`queryClient.invalidateQueries({ queryKey: ['repo', owner, repoName] })`
invalidates both the repo detail AND its languages in one call.

Define all keys in a single file:

```ts
// lib/queryKeys.ts
export const queryKeys = {
  user: (username: string) => ['user', username] as const,
  userRepos: (username: string) => ['user', username, 'repos'] as const,
  repo: (owner: string, repo: string) => ['repo', owner, repo] as const,
  repoLanguages: (owner: string, repo: string) => ['repo', owner, repo, 'languages'] as const,
}
```

If you hardcode query key strings inline, you have failed this part of the project.

---

## Feature Specifications

### useQuery — User Profile

```ts
const { data, isLoading, isError, error } = useQuery({
  queryKey: queryKeys.user(username),
  queryFn: () => fetchUser(username),
  enabled: !!username,   // don't fetch if username is empty
})
```

**UI states to implement:**
- `isLoading` → skeleton loader (not a spinner — skeleton matches the shape of the content)
- `isError` → error message with the HTTP status code
- `data` → render profile card

### useInfiniteQuery — Repository List

```ts
const {
  data,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
} = useInfiniteQuery({
  queryKey: queryKeys.userRepos(username),
  queryFn: ({ pageParam }) => fetchUserRepos(username, pageParam),
  initialPageParam: 1,
  getNextPageParam: (lastPage, allPages) => {
    return lastPage.length === 10 ? allPages.length + 1 : undefined
    // if last page returned 10 items, there may be more — return next page number
    // if less than 10, we've reached the end — return undefined (disables hasNextPage)
  },
})
```

**UI states to implement:**
- Initial load skeleton
- "Load More" button (not auto-scroll for this project)
- `isFetchingNextPage` → loading state on the button
- When `hasNextPage` is false → hide the button
- `placeholderData: keepPreviousData` — so the list doesn't flash blank between page loads

**Flatten pages for rendering:**
```ts
const repos = data?.pages.flatMap((page) => page) ?? []
```

### Dependent Query — Language Bar

The language query must not run until the repo query succeeds:

```ts
const { data: repoData } = useQuery({
  queryKey: queryKeys.repo(owner, repoName),
  queryFn: () => fetchRepo(owner, repoName),
})

const { data: languages } = useQuery({
  queryKey: queryKeys.repoLanguages(owner, repoName),
  queryFn: () => fetchRepoLanguages(owner, repoName),
  enabled: !!repoData,    // only runs after repoData exists
})
```

This teaches the dependent query pattern — a query that waits for another query's result
before it can run. In production this is used when query B needs data from query A's response.

### useMutation — Star / Unstar

```ts
const starMutation = useMutation({
  mutationFn: (isStarred: boolean) =>
    isStarred ? unstarRepo(owner, repoName) : starRepo(owner, repoName),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.repo(owner, repoName) })
  },
  onError: (error) => {
    // show error toast
  },
})
```

**UI states to implement:**
- Button shows current star state (starred / not starred)
- `starMutation.isPending` → disable button + show loading indicator
- On success → repo detail refetches automatically (invalidation triggers it)
- On error → show error, button returns to previous state (optimistic update is optional)

**Optimistic update (optional but valuable):**
```ts
onMutate: async (isStarred) => {
  await queryClient.cancelQueries({ queryKey: queryKeys.repo(owner, repoName) })
  const previous = queryClient.getQueryData(queryKeys.repo(owner, repoName))
  queryClient.setQueryData(queryKeys.repo(owner, repoName), (old) => ({
    ...old,
    stargazers_count: isStarred ? old.stargazers_count - 1 : old.stargazers_count + 1,
  }))
  return { previous }
},
onError: (err, vars, context) => {
  queryClient.setQueryData(queryKeys.repo(owner, repoName), context.previous)
},
```

Build the non-optimistic version first. Add optimistic update only after the basic version works.

---

## Folder Structure

```
src/
├── api/
│   ├── github.ts             ← all fetch functions (no TanStack logic here)
│   └── types.ts              ← GitHub API response types
├── lib/
│   ├── queryClient.ts        ← QueryClient instance
│   └── queryKeys.ts          ← all query keys
├── hooks/
│   ├── useUser.ts            ← wraps useQuery for user profile
│   ├── useUserRepos.ts       ← wraps useInfiniteQuery for repos
│   ├── useRepo.ts            ← wraps useQuery for single repo
│   ├── useRepoLanguages.ts   ← wraps useQuery for languages
│   └── useStarRepo.ts        ← wraps useMutation for starring
├── pages/
│   ├── SearchPage.tsx
│   ├── UserProfilePage.tsx
│   └── RepoDetailPage.tsx
├── components/
│   ├── UserProfileCard.tsx
│   ├── RepoCard.tsx
│   ├── RepoList.tsx
│   ├── LanguageBar.tsx
│   ├── StarButton.tsx
│   └── skeletons/
│       ├── UserProfileSkeleton.tsx
│       └── RepoCardSkeleton.tsx
└── main.tsx
```

**Rule:** `api/github.ts` contains only plain async functions that return data.
No `useQuery` calls inside `api/`. TanStack logic lives exclusively in `hooks/`.
This separation is the professional pattern — it makes the fetch logic independently testable.

---

## The Caching Behavior You Must Observe

These are not optional. Do each one manually and watch the DevTools:

1. **Load a user profile → navigate away → navigate back.**
   On return, data renders instantly with no network request. `staleTime` is still active.

2. **Wait 5 minutes → navigate back to the profile.**
   A background refetch triggers. UI shows stale data immediately, then updates silently.
   This is the `staleTime` expiring.

3. **Load page 1 of repos → click "Load More" → watch DevTools.**
   Page 1 stays in cache. Page 2 is fetched and appended. Navigate away and back — both
   pages are served from cache instantly.

4. **Star a repo → watch the repo detail refetch.**
   `invalidateQueries` marks the repo query as stale and triggers an immediate background refetch.
   The star count updates without a manual page refresh.

5. **Load the same username in two browser tabs.**
   Both tabs share the same cache (same QueryClient instance). Mutations in one tab
   do not automatically update the other — observe this limitation.

---

## Environment Setup

```bash
# .env
VITE_GITHUB_TOKEN=your_personal_access_token_here
```

```ts
// api/github.ts
const headers = {
  Authorization: `Bearer ${import.meta.env.VITE_GITHUB_TOKEN}`,
  Accept: 'application/vnd.github.v3+json',
}
```

Add `.env` to `.gitignore` immediately. Never commit the token.

---

## Completion Checklist

You are done when you can answer YES to all of these:

- [ ] Can you explain what `staleTime` and `gcTime` do and how they differ?
- [ ] Can you explain why `queryKey` is an array and not a string?
- [ ] Can you explain what `enabled: !!username` prevents and why?
- [ ] Can you show a dependent query — a query that waits for another query's data?
- [ ] Can you explain what `invalidateQueries` does after a mutation?
- [ ] Can you explain `isFetching` vs `isLoading` — when is each true?
- [ ] Does navigating back to a visited profile serve data from cache with zero network requests?
- [ ] Does "Load More" append to the existing list without replacing it?
- [ ] Does the star mutation update the UI without a manual refresh?
- [ ] Can you explain `getNextPageParam` and what returning `undefined` does?
- [ ] Did you use TanStack DevTools to observe cache state, query status, and invalidation?
- [ ] Are all fetch functions in `api/github.ts` with zero TanStack imports?

---

## isFetching vs isLoading — Know This

```
isLoading  = true  → no cached data exists AND a fetch is in progress (first load)
isFetching = true  → ANY fetch is in progress, including background refetches

First visit:   isLoading = true,  isFetching = true   → show skeleton
Return visit:  isLoading = false, isFetching = true   → show cached data + subtle spinner
Idle:          isLoading = false, isFetching = false  → show data, nothing happening
```

Show the skeleton only on `isLoading`. Show a subtle top-bar loading indicator on `isFetching`.
This is the difference between a janky UI and a professional one.

---

## What Not to Build

- No authentication flow (just use a PAT in .env)
- No repo creation or deletion
- No commit history
- No user followers list
- No search filters or sorting (stay focused on TanStack concepts)

---

## Estimated Time

| Phase | Time |
|---|---|
| Setup: QueryClient, DevTools, API layer, queryKeys | 1–2 hours |
| useQuery: user profile + UI states + skeleton | 2–3 hours |
| useInfiniteQuery: repo list + Load More | 3–4 hours |
| Dependent query: language bar | 1–2 hours |
| useMutation: star/unstar + invalidation | 2–3 hours |
| Cache behavior observation (the 5 scenarios above) | 1–2 hours |
| Optimistic update (optional) | 1–2 hours |
| **Total** | **11–18 hours** |

Do not skip the cache observation phase. Reading about caching and watching it happen
in DevTools are completely different levels of understanding.
