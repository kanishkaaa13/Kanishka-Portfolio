import { useEffect, useState } from "react";
import { ExternalLink, Github, Code2 } from "lucide-react";
import facts from "@/data/facts";

const TTL = 60 * 60 * 1000;
type GitHubData = { publicRepos: number; recent: { name: string; url: string; description: string | null }[] };
type LeetCodeData = { totalSolved: number; easySolved: number; mediumSolved: number; hardSolved: number };
function readCache<T>(key: string): T | null {
  try { const parsed = JSON.parse(localStorage.getItem(key) || "null") as { savedAt: number; value: T } | null; return parsed && Date.now() - parsed.savedAt < TTL ? parsed.value : null; } catch { return null; }
}
function writeCache<T>(key: string, value: T) { try { localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), value })); } catch { /* Storage can be disabled; live data still renders. */ } }

export default function LiveProfileStats() {
  const [github, setGithub] = useState<GitHubData | null>(null);
  const [leetcode, setLeetcode] = useState<LeetCodeData | null>(null);
  useEffect(() => {
    const githubCached = readCache<GitHubData>("portfolio:github-stats:v1");
    const leetcodeCached = readCache<LeetCodeData>("portfolio:leetcode-stats:v1");
    if (githubCached) setGithub(githubCached);
    if (leetcodeCached) setLeetcode(leetcodeCached);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    if (!githubCached) void (async () => {
      try {
        const userResponse = await fetch("https://api.github.com/users/kanishkaaa13", { headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, signal: controller.signal });
        if (!userResponse.ok) throw new Error("GitHub user lookup failed");
        const user = await userResponse.json() as { public_repos: number };
        const repoResponse = await fetch("https://api.github.com/users/kanishkaaa13/repos?per_page=100&sort=pushed", { headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, signal: controller.signal });
        if (!repoResponse.ok) throw new Error("GitHub repos lookup failed");
        const repos = await repoResponse.json() as { name: string; html_url: string; description: string | null; pushed_at: string; fork: boolean }[];
        const value = { publicRepos: user.public_repos, recent: repos.filter((repo) => !repo.fork).sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at)).slice(0, 3).map(({ name, html_url, description }) => ({ name, url: html_url, description })) };
        writeCache("portfolio:github-stats:v1", value); setGithub(value);
      } catch { if (!controller.signal.aborted) setGithub(null); }
    })();
    if (!leetcodeCached) void (async () => {
      try {
        const response = await fetch(`https://leetcode-stats-api.onrender.com/${encodeURIComponent(facts.links.leetcode)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("LeetCode lookup failed");
        const data = await response.json() as Partial<LeetCodeData>;
        if (![data.totalSolved, data.easySolved, data.mediumSolved, data.hardSolved].every(Number.isFinite)) throw new Error("LeetCode stats unavailable");
        const value = data as LeetCodeData; writeCache("portfolio:leetcode-stats:v1", value); setLeetcode(value);
      } catch { if (!controller.signal.aborted) setLeetcode(null); }
    })();
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, []);
  if (!github && !leetcode) return null;
  return <section className="live-profile-stats" aria-label="Live coding profiles">
    {github && <article className="live-stat-card"><h3><Github size={18}/> GitHub</h3><strong>{github.publicRepos}</strong><span>public repositories</span><div className="live-repo-list"><h4>Recently updated</h4>{github.recent.map((repo) => <a key={repo.url} href={repo.url} target="_blank" rel="noreferrer"><span>{repo.name}<ExternalLink size={12}/></span>{repo.description && <small>{repo.description}</small>}</a>)}</div></article>}
    {leetcode && <article className="live-stat-card"><h3><Code2 size={18}/> LeetCode</h3><strong>{leetcode.totalSolved}</strong><span>problems solved</span><div className="leetcode-breakdown"><span>Easy {leetcode.easySolved}</span><span>Medium {leetcode.mediumSolved}</span><span>Hard {leetcode.hardSolved}</span></div></article>}
  </section>;
}
