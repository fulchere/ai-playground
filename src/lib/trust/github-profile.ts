export type GitHubPublicProfile = {
  id: number;
  login: string;
  created_at: string;
  public_repos: number;
  followers: number;
};

export async function fetchGitHubPublicProfile(
  username: string,
): Promise<GitHubPublicProfile | null> {
  const login = username.trim();
  if (!login) return null;

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "ForgeKit-Trust-Check",
      },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GitHubPublicProfile;
    return data;
  } catch {
    return null;
  }
}
