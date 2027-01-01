import { contributions, type Contribution, type ContributionStatus } from "../data/contributions.ts";
import { requestSignal } from "./requestSignal.ts";

const tracked = contributions.filter(item => item.status === "open");
const cacheKey = "portfolio-pr-status-v1";
const ttl = 15 * 60_000;
type Update = Pick<Contribution, "url" | "status" | "activityAt">;
type Result = { records: readonly Contribution[]; checked: boolean };

function validUpdate(input: unknown): input is Update {
  if (!input || typeof input !== "object") return false;
  const item = input as Partial<Update>;
  return typeof item.url === "string" && tracked.some(pr => pr.url === item.url)
    && (item.status === "open" || item.status === "merged" || item.status === "closed")
    && typeof item.activityAt === "string" && Number.isFinite(Date.parse(item.activityAt));
}
function apply(updates: readonly Update[]): Result {
  const map = new Map(updates.map(update => [update.url, update]));
  return {
    records: contributions.map(item => {
      const update = map.get(item.url);
      return update ? { ...item, status: update.status, activityAt: update.activityAt, date: update.activityAt.slice(0,10) } : item;
    }),
    checked: tracked.every(item => map.has(item.url)),
  };
}
function readCache(): Update[] {
  try {
    const cache = JSON.parse(sessionStorage.getItem(cacheKey) ?? "null");
    if (cache && Number.isFinite(cache.ts) && cache.ts <= Date.now() && Date.now() - cache.ts < ttl && Array.isArray(cache.updates)) {
      return cache.updates.filter(validUpdate);
    }
  } catch { /* storage may be disabled */ }
  return [];
}

/** Refresh only tracked PRs not covered by a recent browser-session cache.
 * Bound concurrency and stop scheduling after GitHub reports rate limiting.
 * A failed request never invents a status or event time.
 */
export async function refreshContributions(signal: AbortSignal): Promise<Result> {
  const updates = readCache();
  const cached = new Set(updates.map(item => item.url));
  const queue = tracked.filter(item => !cached.has(item.url));
  let limited = false;
  let next = 0;
  async function worker() {
    while (!signal.aborted && !limited && next < queue.length) {
      const item = queue[next++];
      const request = requestSignal(5000, signal);
      try {
        const response = await fetch(`https://api.github.com/repos/${item.repository}/pulls/${item.number}`, { signal: request.signal });
        if (response.status === 403 || response.status === 429) { limited = true; continue; }
        if (!response.ok) continue;
        const result = await response.json();
        if (result.state !== "open" && result.state !== "closed") continue;
        const status: ContributionStatus = result.merged === true || result.merged_at ? "merged" : result.state === "closed" ? "closed" : "open";
        const rawTime = status === "merged" ? result.merged_at : status === "closed" ? result.closed_at : result.created_at;
        const activityAt = typeof rawTime === "string" && Number.isFinite(Date.parse(rawTime))
          ? new Date(rawTime).toISOString().replace(".000Z","Z") : status === item.status ? item.activityAt : null;
        if (activityAt && !signal.aborted) updates.push({ url: item.url, status, activityAt });
      } catch { /* keep the saved record on timeout or failure */ }
      finally { request.dispose(); }
    }
  }
  await Promise.all(Array.from({length: Math.min(queue.length, 3)}, worker));
  const result = apply(updates);
  // Only write a complete, freshly verified set. Partial success remains usable
  // in this view, but does not extend the freshness of old cache records.
  if (!signal.aborted && result.checked && queue.length === tracked.length) {
    try { sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), updates })); } catch { /* optional */ }
  }
  return result;
}
