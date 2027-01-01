import { useState, useEffect } from "react";
import { ArrowUpRight, ChevronDown, GitMerge, GitPullRequest, GitPullRequestClosed, MessageSquare, GitFork } from "lucide-react";
import {
  contributionCount, contributionGroups, contributionReviewedAt, contributions,
  type ContributionFilter, type ContributionStatus, type Contribution,
} from "../../data/contributions";
import "./OpenSource.css";

const filters: { id: ContributionFilter; label: string }[] = [
  { id: "all", label: "All activity" }, { id: "merged", label: "Merged PRs" },
  { id: "open", label: "Open PRs" }, { id: "closed", label: "Closed PRs" }, { id: "discussion", label: "Issue discussions" },
  { id: "related", label: "Related work" },
];
const statusInfo = {
  merged: { label: "Merged", icon: GitMerge },
  open: { label: "Open PR", icon: GitPullRequest },
  closed: { label: "Closed", icon: GitPullRequestClosed },
  discussion: { label: "Scoping", icon: MessageSquare },
  related: { label: "Related", icon: GitFork },
} satisfies Record<ContributionStatus, { label: string; icon: typeof GitMerge }>;
const dateLabel = (date: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(date + "T00:00:00Z"));

export default function OpenSource() {
  const [filter, setFilter] = useState<ContributionFilter>("all");
  const [records, setRecords] = useState<readonly Contribution[]>(contributions);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const refresh = async () => {
      const tracked = contributions.filter(item => item.status === "open");
      const states = await Promise.allSettled(tracked.map(async item => {
        const response = await fetch(`https://api.github.com/repos/${item.repository}/pulls/${item.number}`, {signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])});
        if (!response.ok) throw new Error("GitHub unavailable");
        const result = await response.json();
        if (result.state !== "open" && result.state !== "closed") throw new Error("Invalid state");
        const status: ContributionStatus = result.merged === true || result.merged_at ? "merged" : result.state === "closed" ? "closed" : "open";
        return {...item, status};
      }));
      if (!active) return;
      const updates = states.flatMap(state => state.status === "fulfilled" ? [state.value] : []);
      setRecords(contributions.map(item => updates.find(update => update.url === item.url) ?? item));
      setChecked(states.every(state => state.status === "fulfilled"));
    };
    const timer = window.setTimeout(() => void refresh(), 1500);
    return () => {active=false; clearTimeout(timer); controller.abort();};
  }, []);
  const count = (status: ContributionFilter) => contributionCount(status, records);
  const mergedRepos = new Set(records.filter(item => item.status === "merged").map(item => item.repository)).size;
  const groups = contributionGroups(filter, records);
  return (
    <section id="contributions" className="portfolio-shell work-section oss-section scroll-mt-24" aria-labelledby="oss-heading">
      <div className="portfolio-section-heading">
        <h2 id="oss-heading" className="font-funnel">Open source<span>.</span></h2>
        <p>Public contributions to developer tools, scientific software and AI infrastructure. Explore every linked pull request and issue.</p>
      </div>
      <div className="oss-overview">
        <div className="oss-stat"><GitMerge size={20} aria-hidden="true" /><strong>{count("merged")}</strong><span>Merged upstream PRs</span></div>
        <div className="oss-stat"><GitFork size={20} aria-hidden="true" /><strong>{mergedRepos}</strong><span>Repositories with merges</span></div>
        <div className="oss-stat"><GitPullRequest size={20} aria-hidden="true" /><strong>{count("open")}</strong><span>Open upstream PRs</span></div>
        <div className="oss-stat"><MessageSquare size={20} aria-hidden="true" /><strong>{count("discussion")}</strong><span>Issue discussions</span></div>
      </div>
      <div className="oss-toolbar">
        <div className="oss-filters" role="group" aria-label="Filter open source contributions">
          {filters.map(option => (
            <button type="button" key={option.id} aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}>
              {option.label} <span>{count(option.id)}</span>
            </button>
          ))}
        </div>
        <a href="https://github.com/pulls?q=is%3Apr+author%3AZephyrex21+-user%3AZephyrex21" target="_blank" rel="noopener noreferrer" className="oss-history-link">GitHub activity <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      <p className="oss-results" role="status">{count(filter)} records across {groups.length} repositories · Select a repository to expand.</p>
      <div className="oss-repo-grid">
        {groups.map(([repository, entries]) => (
          <details className="oss-repo" key={filter + repository} open={filter !== "all" || undefined}>
            <summary>
              <span className="oss-repo-name"><GitFork size={17} aria-hidden="true" /><span><small>{repository.split("/")[0]}</small><strong>{repository.split("/")[1]}</strong></span></span>
              <span className="oss-repo-meta">
                <span className="oss-repo-count">{entries.length} {entries.length === 1 ? "record" : "records"}</span>
                <ChevronDown className="oss-chevron" size={18} aria-hidden="true" />
              </span>
              <span className="oss-repo-statuses">
                {(["merged", "open", "closed", "discussion", "related"] as const).map(status => {
                  const count = entries.filter(item => item.status === status).length;
                  const Icon = statusInfo[status].icon;
                  return count ? <span key={status} className={"oss-badge oss-" + status}><Icon size={12} aria-hidden="true" />{count} {statusInfo[status].label}</span> : null;
                })}
              </span>
            </summary>
            <ul className="oss-records">
              {entries.map(item => {
                const Icon = statusInfo[item.status].icon;
                return (
                  <li key={item.url} className="oss-record" data-contribution-status={item.status}>
                    <span className={"oss-record-icon oss-" + item.status}><Icon size={17} aria-hidden="true" /></span>
                    <div className="oss-record-body">
                      <div className="oss-record-meta"><span className={"oss-badge oss-" + item.status}>{statusInfo[item.status].label}</span><span>#{item.number}</span><time dateTime={item.date}>{dateLabel(item.date)}</time></div>
                      <a className="oss-record-link" href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <ArrowUpRight size={14} aria-hidden="true" /></a>
                      <p>{item.summary}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
      <p className="oss-footnote">Verified snapshot: {dateLabel(contributionReviewedAt)}. {checked ? "Tracked open PR statuses refreshed from GitHub." : "Unverified live statuses retain the saved snapshot."} Scoping means interest or a proposed approach, not an assigned issue or submitted PR. Related work is not included in upstream merge totals.</p>
    </section>
  );
}
