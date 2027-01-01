import { useSyncExternalStore } from "react";
import { requestSignal } from "./requestSignal";

const GITHUB_USERNAME = "Zephyrex21";
const FALLBACK_REPO_COUNT = 47;
const CACHE_KEY = "gh_stats_v2";
const CACHE_TTL = 60 * 60 * 1000;
type Stats = { repoCount: number; isLive: boolean };
type CachedStats = { repoCount: number; ts: number };
let latest: Stats = { repoCount: FALLBACK_REPO_COUNT, isLive: false };
let nextRefresh = 0;
let pending: Promise<void> | undefined;
const subscribers = new Set<() => void>();
let interval: number | undefined;
let cancelIdle: (() => void) | undefined;

function publish(stats: Stats) {
  if (latest.repoCount === stats.repoCount && latest.isLive === stats.isLive) return;
  latest = stats;
  subscribers.forEach(notify => notify());
}
function readCache(): CachedStats | undefined {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null");
    if (cached && Number.isInteger(cached.repoCount) && cached.repoCount >= 0 && Number.isFinite(cached.ts) && cached.ts <= Date.now()) return cached;
  } catch { /* optional storage */ }
}
async function refresh() {
  if (document.hidden || pending || Date.now() < nextRefresh) return;
  const cached = readCache();
  if (cached) {
    const fresh = Date.now() - cached.ts < CACHE_TTL;
    publish({ repoCount: cached.repoCount, isLive: fresh });
    if (fresh) { nextRefresh = cached.ts + CACHE_TTL; return; }
  }
  pending = (async () => {
    const request = requestSignal(5000);
    try {
      const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { signal: request.signal });
      if (!response.ok) return;
      const data = await response.json();
      if (!Number.isInteger(data.public_repos) || data.public_repos < 0) return;
      publish({ repoCount: data.public_repos, isLive: true });
      nextRefresh = Date.now() + CACHE_TTL;
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ repoCount: data.public_repos, ts: Date.now() })); } catch { /* optional storage */ }
    } catch { /* retain the last observed count */ }
    finally {
      request.dispose();
      if (nextRefresh <= Date.now()) {
        publish({ repoCount: latest.repoCount, isLive: false });
        nextRefresh = Date.now() + 60_000;
      }
    }
  })().finally(() => { pending = undefined; });
  await pending;
}
function onVisible() {
  if (document.hidden) {
    window.clearInterval(interval);
    interval = undefined;
    cancelIdle?.();
    cancelIdle = undefined;
  } else {
    void refresh();
    if (interval === undefined) interval = window.setInterval(refresh, 60_000);
  }
}
function subscribe(notify: () => void) {
  subscribers.add(notify);
  if (subscribers.size === 1) {
    document.addEventListener("visibilitychange", onVisible);
    if (!document.hidden) {
      const schedule = () => { cancelIdle = undefined; onVisible(); };
      if (typeof window.requestIdleCallback === "function") {
        const handle = window.requestIdleCallback(schedule, { timeout: 1800 });
        cancelIdle = () => window.cancelIdleCallback(handle);
      } else {
        const handle = window.setTimeout(schedule, 800);
        cancelIdle = () => window.clearTimeout(handle);
      }
    }
  }
  return () => {
    subscribers.delete(notify);
    if (!subscribers.size) {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(interval);
      interval = undefined;
      cancelIdle?.();
      cancelIdle = undefined;
    }
  };
}
const getSnapshot = () => latest;
export function useGithubStats(): Stats {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
