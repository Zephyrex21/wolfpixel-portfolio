import { useEffect, useState } from "react";

const GITHUB_USERNAME = "Zephyrex21";
const FALLBACK_REPO_COUNT = 47; // Last observed public-repository count (December 2026).
const CACHE_KEY = "gh_stats_v2";
const CACHE_TTL = 60 * 60 * 1000;

type Stats = { repoCount: number; isLive: boolean };
type CachedStats = { repoCount: number; ts: number };

let latest: Stats = { repoCount: FALLBACK_REPO_COUNT, isLive: false };
let nextRefresh = 0;
let pending: Promise<Stats> | undefined;

function readCache(): CachedStats | undefined {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const cached = JSON.parse(raw) as CachedStats;
    if (Number.isInteger(cached.repoCount) && cached.repoCount >= 0 && Number.isFinite(cached.ts)) {
      return cached;
    }
  } catch {
    // Storage may be disabled; the network request still works.
  }
}

async function fetchStats(): Promise<Stats> {
  const cached = readCache();
  if (cached) {
    latest = { repoCount: cached.repoCount, isLive: Date.now() - cached.ts < CACHE_TTL };
    if (latest.isLive) return latest;
  }
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return latest;
    const data = await response.json();
    if (!Number.isInteger(data.public_repos) || data.public_repos < 0) return latest;
    latest = { repoCount: data.public_repos, isLive: true };
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ repoCount: latest.repoCount, ts: Date.now() }));
    } catch {
      // A successful fetch remains usable without storage.
    }
  } catch {
    // Keep the last known count if GitHub is unavailable.
  }
  return latest;
}

function getStats(): Promise<Stats> {
  // Shared across the hero and lazy-mounted contact section, including
  // React StrictMode's duplicate mount effects.
  if (Date.now() < nextRefresh) return Promise.resolve(latest);
  if (!pending) pending = fetchStats().then(result => {
    nextRefresh = Date.now() + (result.isLive ? CACHE_TTL : 60_000);
    return result;
  }).finally(() => { pending = undefined; });
  return pending;
}

export function useGithubStats(): Stats {
  const [stats, setStats] = useState<Stats>(() => latest);

  useEffect(() => {
    let active = true;
    const update = () => getStats().then((result) => { if (active) setStats(result); });
    // Keep the network-only statistic out of the first-paint critical path.
    const idle = typeof window.requestIdleCallback === "function";
    const handle = idle ? window.requestIdleCallback(update, { timeout: 1800 }) : window.setTimeout(update, 800);
    const refresh = window.setInterval(update, 60_000);
    const onVisible = () => { if (!document.hidden) update(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { active = false; window.clearInterval(refresh); document.removeEventListener("visibilitychange", onVisible); if (idle) window.cancelIdleCallback(handle); else window.clearTimeout(handle); };
  }, []);

  return stats;
}
