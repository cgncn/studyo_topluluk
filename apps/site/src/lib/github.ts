/** Build-time reads from the GitHub REST API for the Açık kaynak page (no key needed). */
export interface RepoInfo {
  fullName: string;
  url: string;
  description: string | null;
  license: string | null;
  language: string | null;
  pushedAt: string | null;
  commits: { sha: string; message: string; date: string | null; url: string }[];
}

type Fetch = typeof fetch;

const headers = (token?: string): HeadersInit => ({
  accept: 'application/vnd.github+json',
  'user-agent': 'studyo-site-build',
  ...(token ? { authorization: `Bearer ${token}` } : {}),
});

/** One repository with its last commits; null when GitHub cannot be reached (rate limit, offline). */
export async function readRepo(
  fullName: string,
  options: { fetch?: Fetch; token?: string; commits?: number } = {},
): Promise<RepoInfo | null> {
  const get = options.fetch ?? fetch;
  const base = `https://api.github.com/repos/${fullName}`;
  try {
    const [repoRes, commitsRes] = await Promise.all([
      get(base, { headers: headers(options.token) }),
      get(`${base}/commits?per_page=${options.commits ?? 5}`, { headers: headers(options.token) }),
    ]);
    if (!repoRes.ok) return null;
    const repo = (await repoRes.json()) as {
      full_name: string;
      html_url: string;
      description: string | null;
      license: { spdx_id: string } | null;
      language: string | null;
      pushed_at: string | null;
      private: boolean;
    };
    if (repo.private) return null;
    const commits = commitsRes.ok
      ? ((await commitsRes.json()) as {
          sha: string;
          html_url: string;
          commit: { message: string; committer: { date: string } | null };
        }[])
      : [];
    return {
      fullName: repo.full_name,
      url: repo.html_url,
      description: repo.description,
      license: repo.license?.spdx_id ?? null,
      language: repo.language,
      pushedAt: repo.pushed_at,
      commits: commits.map((c) => ({
        sha: c.sha.slice(0, 7),
        // First line only: the body may hold co-author trailers and long notes.
        message: c.commit.message.split('\n')[0] ?? '',
        date: c.commit.committer?.date ?? null,
        url: c.html_url,
      })),
    };
  } catch {
    return null;
  }
}

export interface UserRepo {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
}

/**
 * A member's public, non-fork repositories, most recently pushed first (task 4B.8). Empty when
 * GitHub cannot be reached; the member page is then built without the list.
 */
export async function readUserRepos(
  login: string,
  options: { fetch?: Fetch; token?: string; limit?: number } = {},
): Promise<UserRepo[]> {
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(login)) return [];
  const get = options.fetch ?? fetch;
  try {
    const res = await get(
      `https://api.github.com/users/${login}/repos?type=owner&sort=pushed&per_page=30`,
      { headers: headers(options.token) },
    );
    if (!res.ok) return [];
    const repos = (await res.json()) as {
      name: string;
      html_url: string;
      description: string | null;
      language: string | null;
      fork: boolean;
      private: boolean;
      archived: boolean;
    }[];
    return repos
      .filter(
        (r) => !r.fork && !r.private && !r.archived && /^https:\/\/github\.com\//.test(r.html_url),
      )
      .slice(0, options.limit ?? 6)
      .map((r) => ({
        name: r.name,
        url: r.html_url,
        description: r.description,
        language: r.language,
      }));
  } catch {
    return [];
  }
}
