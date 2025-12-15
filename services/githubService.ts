import { GitHubRepo, GitHubTreeItem, LanguageStats, RepoData } from '../types';

const BASE_URL = 'https://api.github.com';

// Optional: Pass a token if the user provides one to increase rate limits
export const fetchRepoData = async (
  owner: string,
  repo: string,
  token?: string
): Promise<RepoData> => {
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
  };

  if (token) {
    headers['Authorization'] = `token ${token}`;
  }

  // 1. Fetch Basic Details
  const detailsResponse = await fetch(`${BASE_URL}/repos/${owner}/${repo}`, { headers });
  if (!detailsResponse.ok) {
    if (detailsResponse.status === 404) throw new Error('Repository not found');
    if (detailsResponse.status === 403) throw new Error('API Rate limit exceeded. Please try again later or provide a token.');
    throw new Error(`GitHub API Error: ${detailsResponse.statusText}`);
  }
  const details: GitHubRepo = await detailsResponse.json();

  // 2. Fetch Languages
  const langResponse = await fetch(`${BASE_URL}/repos/${owner}/${repo}/languages`, { headers });
  const languages: LanguageStats = await langResponse.json();

  // 3. Fetch Git Tree (Recursive)
  // We need the default branch SHA or name first, which we have in `details.default_branch`
  const treeResponse = await fetch(
    `${BASE_URL}/repos/${owner}/${repo}/git/trees/${details.default_branch}?recursive=1`,
    { headers }
  );
  
  let tree: GitHubTreeItem[] = [];
  if (treeResponse.ok) {
    const treeData = await treeResponse.json();
    tree = treeData.tree;
  } else if (treeResponse.status === 409) {
    // Repository is empty
    tree = [];
  } else {
    // Depending on size, recursive tree might fail or be truncated.
    // For visualization purposes, we accept what we get or handle error gracefully.
    console.warn('Could not fetch full tree', treeResponse.statusText);
  }

  // 4. Try to fetch README
  let readmeContent: string | undefined;
  try {
    const readmeResponse = await fetch(`${BASE_URL}/repos/${owner}/${repo}/readme`, { 
        headers: { ...headers, 'Accept': 'application/vnd.github.raw' } 
    });
    if (readmeResponse.ok) {
        readmeContent = await readmeResponse.text();
    }
  } catch (e) {
      console.warn("Failed to fetch readme", e);
  }

  return {
    details,
    languages,
    tree,
    readmeContent
  };
};

export const parseRepoUrl = (url: string): { owner: string; repo: string } | null => {
  try {
    const u = new URL(url);
    if (u.hostname !== 'github.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch (e) {
    return null;
  }
};